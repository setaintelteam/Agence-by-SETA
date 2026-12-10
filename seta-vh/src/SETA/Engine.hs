module SETA.Engine
  ( newLedger
  , availableCapacity
  , submitRequest
  , approveRequest
  , rejectRequest
  , reserveAllocation
  , allocateReservation
  , suspendAllocation
  , resumeAllocation
  , releaseAllocation
  , destroyAllocation
  , findAllocation
  ) where

import Data.Char (isSpace)
import SETA.Types
import SETA.StateMachine (transition)
import TRINE.Arithmetic
  ( addResources
  , fitsWithin
  , isNonNegative
  , subtractResources
  )
import TRIKA.Policy
  ( checkApprovalForReservation
  , checkNamespaceIsolation
  , checkNonNegativeResources
  )

newLedger :: ResourceVector -> Either EngineError Ledger
newLedger capacity
  | isNonNegative capacity =
      Right (Ledger capacity zeroResources [] [] [])
  | otherwise = Left InvalidLedgerCapacity

availableCapacity :: Ledger -> ResourceVector
availableCapacity ledger =
  subtractResources (totalCapacity ledger) (committedCapacity ledger)

findAllocation :: RequestId -> Ledger -> Maybe Allocation
findAllocation wanted ledger =
  findById (allocations ledger)
  where
    findById [] = Nothing
    findById (item:rest)
      | requestId (allocationRequest item) == wanted = Just item
      | otherwise = findById rest

validateAction :: String -> Integer -> Either EngineError ()
validateAction actor timestamp
  | null actor || all isSpace actor = Left InvalidActor
  | timestamp < 0 = Left InvalidTimestamp
  | otherwise = Right ()

appendEvent
  :: Ledger
  -> RequestId
  -> String
  -> String
  -> Integer
  -> Maybe AllocationState
  -> AllocationState
  -> Ledger
appendEvent ledger rid action actor timestamp fromState toState =
  let (requestedClass, observedClass) =
        case findAllocation rid ledger of
          Just allocation ->
            ( requestedExecutionClassification (allocationRequest allocation)
            , allocationObservedExecutionClassification allocation
            )
          Nothing -> (unknownExecutionClassification, unknownExecutionClassification)
      event = LedgerEvent
        (length (auditEvents ledger) + 1)
        rid action actor timestamp fromState toState requestedClass observedClass
  in ledger { auditEvents = auditEvents ledger ++ [event] }

replaceAllocation :: Allocation -> Ledger -> Ledger
replaceAllocation replacement ledger =
  ledger { allocations = map replaceOne (allocations ledger) }
  where
    replaceOne current
      | requestId (allocationRequest current) == requestId (allocationRequest replacement) = replacement
      | otherwise = current

submitRequest
  :: Namespace
  -> String
  -> Integer
  -> AllocationRequest
  -> Ledger
  -> Either EngineError Ledger
submitRequest callerNamespace actor timestamp request ledger = do
  validateAction actor timestamp
  checkNamespaceIsolation callerNamespace (requestNamespace request)
  checkNonNegativeResources (requestedResources request)
  validateExecutionClassification (requestedExecutionClassification request)
  let requestIdentifier = case requestId request of RequestId value -> value
      namespaceIdentifier = case requestNamespace request of Namespace value -> value
      nonBlank value = any (not . isSpace) value
      requestedClass = executionClass (requestedExecutionClassification request)
  if not (nonBlank (requesterId request)) ||
     not (nonBlank (idempotencyKey request)) ||
     not (nonBlank requestIdentifier) ||
     not (nonBlank namespaceIdentifier)
    then Left InvalidRequest
    else Right ()
  -- This engine is a virtual-capacity accounting boundary. Unknown remains
  -- unknown for legacy requests; explicit simulation/physical labels cannot
  -- be substituted for this virtual boundary.
  if requestedClass /= Unknown && requestedClass /= Virtual
    then Left ExecutionClassMismatch
    else Right ()
  case lookupIdempotency (idempotencyKey request) (idempotencyRecords ledger) of
    Just (existingId, existingRequest)
      | existingId == requestId request && existingRequest == request -> Right ledger
      | otherwise -> Left IdempotencyConflict
    Nothing ->
      if any ((== requestId request) . requestId . allocationRequest) (allocations ledger)
        then Left DuplicateRequestIdentifier
        else
          let observedClass =
                if requestedClass == Unknown
                  then unknownExecutionClassification
                  else virtualExecutionClassification
              allocation = Allocation request Requested Nothing observedClass
              next = ledger
                { allocations = allocations ledger ++ [allocation]
                , idempotencyRecords = idempotencyRecords ledger ++
                    [(idempotencyKey request, requestId request, request)]
                }
          in Right (appendEvent next (requestId request) "REQUESTED" actor timestamp Nothing Requested)

lookupIdempotency :: String -> [(String, RequestId, AllocationRequest)] -> Maybe (RequestId, AllocationRequest)
lookupIdempotency _ [] = Nothing
lookupIdempotency key ((storedKey, rid, request):rest)
  | key == storedKey = Just (rid, request)
  | otherwise = lookupIdempotency key rest

approveRequest
  :: Namespace -> String -> Integer -> RequestId -> Ledger
  -> Either EngineError Ledger
approveRequest callerNamespace actor timestamp rid ledger = do
  validateAction actor timestamp
  allocation <- maybe (Left RequestNotFound) Right (findAllocation rid ledger)
  checkNamespaceIsolation callerNamespace (requestNamespace (allocationRequest allocation))
  nextState <- transition (allocationState allocation) Approved
  let updated = allocation { allocationState = nextState, allocationApprover = Just actor }
      next = replaceAllocation updated ledger
  Right (appendEvent next rid "APPROVED" actor timestamp (Just (allocationState allocation)) nextState)

rejectRequest
  :: Namespace -> String -> Integer -> RequestId -> Ledger
  -> Either EngineError Ledger
rejectRequest callerNamespace actor timestamp rid ledger = do
  validateAction actor timestamp
  allocation <- maybe (Left RequestNotFound) Right (findAllocation rid ledger)
  checkNamespaceIsolation callerNamespace (requestNamespace (allocationRequest allocation))
  nextState <- transition (allocationState allocation) Rejected
  let updated = allocation { allocationState = nextState }
      next = replaceAllocation updated ledger
  Right (appendEvent next rid "REJECTED" actor timestamp (Just (allocationState allocation)) nextState)

reserveAllocation
  :: Namespace -> String -> Integer -> RequestId -> Ledger
  -> Either EngineError Ledger
reserveAllocation callerNamespace actor timestamp rid ledger = do
  validateAction actor timestamp
  allocation <- maybe (Left RequestNotFound) Right (findAllocation rid ledger)
  let request = allocationRequest allocation
  checkNamespaceIsolation callerNamespace (requestNamespace request)
  checkApprovalForReservation (allocationState allocation)
  let available = availableCapacity ledger
  if not (isNonNegative available) then Left CapacityInvariantViolation else Right ()
  if not (fitsWithin (requestedResources request) available)
    then Left InsufficientCapacity
    else do
      nextState <- transition (allocationState allocation) Reserved
      let updated = allocation { allocationState = nextState }
          withAllocation = replaceAllocation updated ledger
          withCapacity = withAllocation
            { committedCapacity = addResources (committedCapacity ledger) (requestedResources request) }
      Right (appendEvent withCapacity rid "RESERVED" actor timestamp (Just (allocationState allocation)) nextState)

allocateReservation
  :: Namespace -> String -> Integer -> RequestId -> Ledger
  -> Either EngineError Ledger
allocateReservation callerNamespace actor timestamp rid ledger = do
  validateAction actor timestamp
  allocation <- maybe (Left RequestNotFound) Right (findAllocation rid ledger)
  checkNamespaceIsolation callerNamespace (requestNamespace (allocationRequest allocation))
  nextState <- transition (allocationState allocation) Allocated
  let updated = allocation { allocationState = nextState }
      next = replaceAllocation updated ledger
  Right (appendEvent next rid "ALLOCATED" actor timestamp (Just (allocationState allocation)) nextState)

suspendAllocation
  :: Namespace -> String -> Integer -> RequestId -> Ledger
  -> Either EngineError Ledger
suspendAllocation callerNamespace actor timestamp rid ledger = do
  validateAction actor timestamp
  allocation <- maybe (Left RequestNotFound) Right (findAllocation rid ledger)
  checkNamespaceIsolation callerNamespace (requestNamespace (allocationRequest allocation))
  nextState <- transition (allocationState allocation) Suspended
  let updated = allocation { allocationState = nextState }
      next = replaceAllocation updated ledger
  Right (appendEvent next rid "SUSPENDED" actor timestamp (Just (allocationState allocation)) nextState)

resumeAllocation
  :: Namespace -> String -> Integer -> RequestId -> Ledger
  -> Either EngineError Ledger
resumeAllocation callerNamespace actor timestamp rid ledger = do
  validateAction actor timestamp
  allocation <- maybe (Left RequestNotFound) Right (findAllocation rid ledger)
  checkNamespaceIsolation callerNamespace (requestNamespace (allocationRequest allocation))
  nextState <- transition (allocationState allocation) Allocated
  let updated = allocation { allocationState = nextState }
      next = replaceAllocation updated ledger
  Right (appendEvent next rid "RESUMED" actor timestamp (Just (allocationState allocation)) nextState)

releaseAllocation
  :: Namespace -> String -> Integer -> RequestId -> Ledger
  -> Either EngineError (Ledger, ReleaseDisposition)
releaseAllocation callerNamespace actor timestamp rid ledger = do
  validateAction actor timestamp
  allocation <- maybe (Left RequestNotFound) Right (findAllocation rid ledger)
  checkNamespaceIsolation callerNamespace (requestNamespace (allocationRequest allocation))
  case allocationState allocation of
    Released -> Right (ledger, AlreadyReleased)
    Destroyed -> Right (ledger, AlreadyReleased)
    currentState -> do
      nextState <- transition currentState Released
      let reduced = subtractResources (committedCapacity ledger) (requestedResources (allocationRequest allocation))
      if not (isNonNegative reduced) then Left CapacityInvariantViolation else Right ()
      let updated = allocation { allocationState = nextState }
          withAllocation = replaceAllocation updated ledger
          withCapacity = withAllocation { committedCapacity = reduced }
          recorded = appendEvent withCapacity rid "RELEASED" actor timestamp (Just currentState) nextState
      Right (recorded, ReleasedNow)

destroyAllocation
  :: Namespace -> String -> Integer -> RequestId -> Ledger
  -> Either EngineError Ledger
destroyAllocation callerNamespace actor timestamp rid ledger = do
  validateAction actor timestamp
  allocation <- maybe (Left RequestNotFound) Right (findAllocation rid ledger)
  checkNamespaceIsolation callerNamespace (requestNamespace (allocationRequest allocation))
  nextState <- transition (allocationState allocation) Destroyed
  let updated = allocation { allocationState = nextState }
      next = replaceAllocation updated ledger
  Right (appendEvent next rid "DESTROYED" actor timestamp (Just (allocationState allocation)) nextState)

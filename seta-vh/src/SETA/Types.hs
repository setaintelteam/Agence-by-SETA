module SETA.Types
  ( Namespace(..)
  , RequestId(..)
  , ResourceVector(..)
  , zeroResources
  , ExecutionClass(..)
  , ExecutionClassification(..)
  , unknownExecutionClassification
  , virtualExecutionClassification
  , validateExecutionClassification
  , AllocationRequest(..)
  , AllocationState(..)
  , Allocation(..)
  , LedgerEvent(..)
  , Ledger(..)
  , EngineError(..)
  , ReleaseDisposition(..)
  ) where

newtype Namespace = Namespace String
  deriving (Eq, Show)

newtype RequestId = RequestId String
  deriving (Eq, Ord, Show)

-- All quantities remain logical accounting units, never physical hardware claims.
data ResourceVector = ResourceVector
  { vCpu        :: Integer
  , vRamMiB     :: Integer
  , vGpu        :: Integer
  , vVramMiB    :: Integer
  , storageMiB  :: Integer
  , networkMbps :: Integer
  } deriving (Eq, Show)

zeroResources :: ResourceVector
zeroResources = ResourceVector 0 0 0 0 0 0

data ExecutionClass = Unknown | Simulation | Virtual | Physical
  deriving (Eq, Show)

-- Evidence references are opaque pointers. This type does not authenticate them.
data ExecutionClassification = ExecutionClassification
  { executionClass :: ExecutionClass
  , executionEvidenceRefs :: [String]
  } deriving (Eq, Show)

unknownExecutionClassification :: ExecutionClassification
unknownExecutionClassification = ExecutionClassification Unknown []

virtualExecutionClassification :: ExecutionClassification
virtualExecutionClassification = ExecutionClassification Virtual []

validateExecutionClassification :: ExecutionClassification -> Either EngineError ()
validateExecutionClassification classification
  | any null (executionEvidenceRefs classification) = Left InvalidExecutionClassification
  | hasDuplicates (executionEvidenceRefs classification) = Left InvalidExecutionClassification
  | executionClass classification == Physical && null (executionEvidenceRefs classification) =
      Left InvalidExecutionClassification
  | otherwise = Right ()
  where
    hasDuplicates values = length values /= length (unique values)
    unique [] = []
    unique (value:rest) = value : unique (filter (/= value) rest)

data AllocationRequest = AllocationRequest
  { requestId                         :: RequestId
  , requesterId                       :: String
  , requestNamespace                  :: Namespace
  , idempotencyKey                    :: String
  , requestedResources                :: ResourceVector
  , requestedExecutionClassification :: ExecutionClassification
  } deriving (Eq, Show)

data AllocationState
  = Requested
  | Approved
  | Reserved
  | Allocated
  | Suspended
  | Released
  | Rejected
  | Destroyed
  deriving (Eq, Show)

data Allocation = Allocation
  { allocationRequest                      :: AllocationRequest
  , allocationState                        :: AllocationState
  , allocationApprover                    :: Maybe String
  , allocationObservedExecutionClassification :: ExecutionClassification
  } deriving (Eq, Show)

data LedgerEvent = LedgerEvent
  { eventSequence       :: Int
  , eventRequestId      :: RequestId
  , eventAction         :: String
  , eventActor          :: String
  , eventAtEpochSeconds :: Integer
  , eventFromState      :: Maybe AllocationState
  , eventToState        :: AllocationState
  , eventRequestedExecutionClassification :: ExecutionClassification
  , eventObservedExecutionClassification  :: ExecutionClassification
  } deriving (Eq, Show)

data Ledger = Ledger
  { totalCapacity      :: ResourceVector
  , committedCapacity  :: ResourceVector
  , allocations        :: [Allocation]
  , idempotencyRecords :: [(String, RequestId, AllocationRequest)]
  , auditEvents        :: [LedgerEvent]
  } deriving (Eq, Show)

data EngineError
  = InvalidLedgerCapacity
  | InvalidRequest
  | InvalidActor
  | InvalidTimestamp
  | InvalidExecutionClassification
  | ExecutionClassMismatch
  | NamespaceIsolationFailure
  | NegativeResourceRequest
  | DuplicateRequestIdentifier
  | IdempotencyConflict
  | RequestNotFound
  | ApprovalRequired
  | InsufficientCapacity
  | CapacityInvariantViolation
  | InvalidStateTransition
  deriving (Eq, Show)

data ReleaseDisposition = ReleasedNow | AlreadyReleased
  deriving (Eq, Show)

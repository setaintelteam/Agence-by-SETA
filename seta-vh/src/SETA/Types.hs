module SETA.Types
  ( Namespace(..)
  , RequestId(..)
  , ResourceVector(..)
  , zeroResources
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

-- Every quantity is a virtual accounting unit, not a physical hardware claim.
data ResourceVector = ResourceVector
  { vCpu       :: Integer
  , vRamMiB    :: Integer
  , vGpu       :: Integer
  , vVramMiB   :: Integer
  , storageMiB :: Integer
  , networkMbps :: Integer
  } deriving (Eq, Show)

zeroResources :: ResourceVector
zeroResources = ResourceVector 0 0 0 0 0 0

data AllocationRequest = AllocationRequest
  { requestId          :: RequestId
  , requesterId        :: String
  , requestNamespace   :: Namespace
  , idempotencyKey     :: String
  , requestedResources :: ResourceVector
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
  { allocationRequest  :: AllocationRequest
  , allocationState    :: AllocationState
  , allocationApprover :: Maybe String
  } deriving (Eq, Show)

data LedgerEvent = LedgerEvent
  { eventSequence       :: Int
  , eventRequestId      :: RequestId
  , eventAction         :: String
  , eventActor          :: String
  , eventAtEpochSeconds :: Integer
  , eventFromState      :: Maybe AllocationState
  , eventToState        :: AllocationState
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

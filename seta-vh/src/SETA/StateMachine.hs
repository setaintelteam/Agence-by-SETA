module SETA.StateMachine
  ( canTransition
  , transition
  ) where

import SETA.Types (AllocationState(..), EngineError(..))

canTransition :: AllocationState -> AllocationState -> Bool
canTransition Requested Approved = True
canTransition Requested Rejected = True
canTransition Approved Reserved = True
canTransition Approved Rejected = True
canTransition Reserved Allocated = True
canTransition Reserved Released = True
canTransition Allocated Suspended = True
canTransition Allocated Released = True
canTransition Suspended Allocated = True
canTransition Suspended Released = True
canTransition Released Destroyed = True
canTransition _ _ = False

transition :: AllocationState -> AllocationState -> Either EngineError AllocationState
transition from to
  | canTransition from to = Right to
  | otherwise = Left InvalidStateTransition

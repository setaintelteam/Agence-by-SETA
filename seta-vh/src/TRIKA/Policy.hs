module TRIKA.Policy
  ( checkNamespaceIsolation
  , checkNonNegativeResources
  , checkApprovalForReservation
  ) where

import SETA.Types
  ( AllocationState(..)
  , EngineError(..)
  , Namespace
  , ResourceVector
  )
import TRINE.Arithmetic (isNonNegative)

-- Totality: every request returns an explicit success or a typed policy error.
checkNamespaceIsolation :: Namespace -> Namespace -> Either EngineError ()
checkNamespaceIsolation callerNamespace resourceNamespace
  | callerNamespace == resourceNamespace = Right ()
  | otherwise = Left NamespaceIsolationFailure

checkNonNegativeResources :: ResourceVector -> Either EngineError ()
checkNonNegativeResources resources
  | isNonNegative resources = Right ()
  | otherwise = Left NegativeResourceRequest

-- Approval must be recorded before any capacity is reserved.
checkApprovalForReservation :: AllocationState -> Either EngineError ()
checkApprovalForReservation Approved = Right ()
checkApprovalForReservation _ = Left ApprovalRequired

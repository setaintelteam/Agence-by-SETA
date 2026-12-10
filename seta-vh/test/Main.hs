module Main (main) where

import Control.Monad (unless)
import System.Exit (exitFailure)
import SETA.Engine
import SETA.Types

assertEqual :: (Eq a, Show a) => String -> a -> a -> IO ()
assertEqual label expected actual =
  unless (expected == actual) $ do
    putStrLn ("FAIL: " ++ label ++ " expected " ++ show expected ++ " but got " ++ show actual)
    exitFailure

assertTrue :: String -> Bool -> IO ()
assertTrue label condition =
  unless condition $ do
    putStrLn ("FAIL: " ++ label)
    exitFailure

rightOrFail :: Show e => Either e a -> IO a
rightOrFail (Right value) = pure value
rightOrFail (Left err) = do
  putStrLn ("Unexpected error: " ++ show err)
  exitFailure

namespaceA :: Namespace
namespaceA = Namespace "member-A"

capacity :: ResourceVector
capacity = ResourceVector 8 16384 2 8192 100000 10000

request :: AllocationRequest
request = AllocationRequest
  (RequestId "REQ-001")
  "MEMBER-A"
  namespaceA
  "IDEMP-001"
  (ResourceVector 2 2048 1 4096 10000 1000)
  virtualExecutionClassification

main :: IO ()
main = do
  emptyLedger <- rightOrFail (newLedger capacity)
  submitted <- rightOrFail (submitRequest namespaceA "MEMBER-A" 100 request emptyLedger)

  assertEqual "request begins pending approval" (Just Requested)
    (allocationState <$> findAllocation (RequestId "REQ-001") submitted)
  assertEqual "requested class is explicitly virtual" (Just virtualExecutionClassification)
    (requestedExecutionClassification . allocationRequest <$> findAllocation (RequestId "REQ-001") submitted)
  assertEqual "observed allocation boundary is virtual" (Just virtualExecutionClassification)
    (allocationObservedExecutionClassification <$> findAllocation (RequestId "REQ-001") submitted)
  assertTrue "reservation before approval is blocked"
    (isLeft (reserveAllocation namespaceA "MEMBER-A" 101 (RequestId "REQ-001") submitted))

  approved <- rightOrFail (approveRequest namespaceA "APPROVER-A" 102 (RequestId "REQ-001") submitted)
  reserved <- rightOrFail (reserveAllocation namespaceA "APPROVER-A" 103 (RequestId "REQ-001") approved)
  assertEqual "capacity committed after reservation"
    (ResourceVector 2 2048 1 4096 10000 1000) (committedCapacity reserved)

  allocated <- rightOrFail (allocateReservation namespaceA "SYSTEM" 104 (RequestId "REQ-001") reserved)
  suspended <- rightOrFail (suspendAllocation namespaceA "SYSTEM" 105 (RequestId "REQ-001") allocated)
  resumed <- rightOrFail (resumeAllocation namespaceA "SYSTEM" 106 (RequestId "REQ-001") suspended)
  (released, firstRelease) <- rightOrFail (releaseAllocation namespaceA "SYSTEM" 107 (RequestId "REQ-001") resumed)
  (releasedAgain, secondRelease) <- rightOrFail (releaseAllocation namespaceA "SYSTEM" 108 (RequestId "REQ-001") released)

  assertEqual "first release applies capacity return" ReleasedNow firstRelease
  assertEqual "duplicate release is idempotent" AlreadyReleased secondRelease
  assertEqual "duplicate release does not change ledger" released releasedAgain
  assertEqual "capacity fully restored" zeroResources (committedCapacity releasedAgain)

  destroyed <- rightOrFail (destroyAllocation namespaceA "SYSTEM" 109 (RequestId "REQ-001") releasedAgain)
  assertEqual "destroy follows release" (Just Destroyed)
    (allocationState <$> findAllocation (RequestId "REQ-001") destroyed)
  assertEqual "audit sequence is append-only and ordered" [1..8]
    (map eventSequence (auditEvents destroyed))
  assertTrue "audit events preserve requested virtual class"
    (all ((== virtualExecutionClassification) . eventRequestedExecutionClassification) (auditEvents destroyed))
  assertTrue "audit events preserve observed virtual class"
    (all ((== virtualExecutionClassification) . eventObservedExecutionClassification) (auditEvents destroyed))

  duplicateSubmit <- rightOrFail (submitRequest namespaceA "MEMBER-A" 110 request submitted)
  assertEqual "same idempotency key and request does not duplicate allocation" submitted duplicateSubmit
  let conflictingRequest = request { requestId = RequestId "REQ-OTHER" }
  assertTrue "idempotency key cannot be reused for a different request"
    (isLeft (submitRequest namespaceA "MEMBER-A" 110 conflictingRequest submitted))

  assertEqual "simulation cannot substitute for virtual allocation" (Left ExecutionClassMismatch)
    (submitRequest namespaceA "MEMBER-A" 111
      (request { requestId = RequestId "REQ-SIM", idempotencyKey = "IDEMP-SIM"
               , requestedExecutionClassification = ExecutionClassification Simulation [] }) submitted)
  assertEqual "physical cannot substitute for virtual allocation" (Left ExecutionClassMismatch)
    (submitRequest namespaceA "MEMBER-A" 112
      (request { requestId = RequestId "REQ-PHYS", idempotencyKey = "IDEMP-PHYS"
               , requestedExecutionClassification = ExecutionClassification Physical ["evidence://pointer-only"] }) submitted)
  assertEqual "physical without evidence reference is invalid" (Left InvalidExecutionClassification)
    (submitRequest namespaceA "MEMBER-A" 113
      (request { requestId = RequestId "REQ-PHYS-NO-EVIDENCE", idempotencyKey = "IDEMP-PHYS-NO-EVIDENCE"
               , requestedExecutionClassification = ExecutionClassification Physical [] }) submitted)

  assertTrue "namespace isolation rejects cross-member access"
    (isLeft (approveRequest (Namespace "member-B") "APPROVER-B" 114 (RequestId "REQ-001") submitted))

  oversized <- rightOrFail (newLedger capacity)
  let largeRequest = request
        { requestId = RequestId "REQ-LARGE"
        , idempotencyKey = "IDEMP-LARGE"
        , requestedResources = ResourceVector 9 0 0 0 0 0
        }
  largeSubmitted <- rightOrFail (submitRequest namespaceA "MEMBER-A" 115 largeRequest oversized)
  largeApproved <- rightOrFail (approveRequest namespaceA "APPROVER-A" 116 (RequestId "REQ-LARGE") largeSubmitted)
  assertTrue "over-capacity reservation is rejected"
    (isLeft (reserveAllocation namespaceA "APPROVER-A" 117 (RequestId "REQ-LARGE") largeApproved))

  let negativeRequest = request
        { requestId = RequestId "REQ-NEG"
        , idempotencyKey = "IDEMP-NEG"
        , requestedResources = ResourceVector (-1) 0 0 0 0 0
        }
  assertTrue "negative resources are rejected"
    (isLeft (submitRequest namespaceA "MEMBER-A" 118 negativeRequest emptyLedger))

  let unknownRequest = request
        { requestId = RequestId "REQ-UNKNOWN"
        , idempotencyKey = "IDEMP-UNKNOWN"
        , requestedExecutionClassification = unknownExecutionClassification
        }
  unknownSubmitted <- rightOrFail (submitRequest namespaceA "MEMBER-A" 119 unknownRequest emptyLedger)
  assertEqual "legacy unknown request remains unknown" (Just unknownExecutionClassification)
    (requestedExecutionClassification . allocationRequest <$> findAllocation (RequestId "REQ-UNKNOWN") unknownSubmitted)
  assertEqual "unknown request is not upgraded by virtual engine label" (Just unknownExecutionClassification)
    (allocationObservedExecutionClassification <$> findAllocation (RequestId "REQ-UNKNOWN") unknownSubmitted)
  assertEqual "unknown classification is preserved in audit" (Just unknownExecutionClassification)
    (eventObservedExecutionClassification <$> safeLast (auditEvents unknownSubmitted))

  putStrLn "SETA-VH-001 execution-class acceptance tests passed."

safeLast :: [a] -> Maybe a
safeLast [] = Nothing
safeLast values = Just (last values)

isLeft :: Either a b -> Bool
isLeft (Left _) = True
isLeft (Right _) = False

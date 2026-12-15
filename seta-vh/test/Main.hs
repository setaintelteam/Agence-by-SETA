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

main :: IO ()
main = do
  emptyLedger <- rightOrFail (newLedger capacity)
  submitted <- rightOrFail (submitRequest namespaceA "MEMBER-A" 100 request emptyLedger)

  assertEqual "request begins pending approval" (Just Requested)
    (allocationState <$> findAllocation (RequestId "REQ-001") submitted)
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

  duplicateSubmit <- rightOrFail (submitRequest namespaceA "MEMBER-A" 110 request submitted)
  assertEqual "same idempotency key and request does not duplicate allocation" submitted duplicateSubmit
  let conflictingRequest = request { requestId = RequestId "REQ-OTHER" }
  assertTrue "idempotency key cannot be reused for a different request"
    (isLeft (submitRequest namespaceA "MEMBER-A" 110 conflictingRequest submitted))

  assertTrue "namespace isolation rejects cross-member access"
    (isLeft (approveRequest (Namespace "member-B") "APPROVER-B" 111 (RequestId "REQ-001") submitted))

  oversized <- rightOrFail (newLedger capacity)
  let largeRequest = request
        { requestId = RequestId "REQ-LARGE"
        , idempotencyKey = "IDEMP-LARGE"
        , requestedResources = ResourceVector 9 0 0 0 0 0
        }
  largeSubmitted <- rightOrFail (submitRequest namespaceA "MEMBER-A" 112 largeRequest oversized)
  largeApproved <- rightOrFail (approveRequest namespaceA "APPROVER-A" 113 (RequestId "REQ-LARGE") largeSubmitted)
  assertTrue "over-capacity reservation is rejected"
    (isLeft (reserveAllocation namespaceA "APPROVER-A" 114 (RequestId "REQ-LARGE") largeApproved))

  let negativeRequest = request { requestedResources = ResourceVector (-1) 0 0 0 0 0 }
  assertTrue "negative vCPU resources are rejected"
    (isLeft (submitRequest namespaceA "MEMBER-A" 115 negativeRequest emptyLedger))
  let negativeGpuRequest = request { requestedResources = ResourceVector 0 0 (-1) 0 0 0 }
  assertTrue "negative vGPU resources are rejected"
    (isLeft (submitRequest namespaceA "MEMBER-A" 116 negativeGpuRequest emptyLedger))
  let negativeVramRequest = request { requestedResources = ResourceVector 0 0 0 (-1) 0 0 }
  assertTrue "negative vRAM resources are rejected"
    (isLeft (submitRequest namespaceA "MEMBER-A" 117 negativeVramRequest emptyLedger))

  gpuLedger <- rightOrFail (newLedger capacity)
  let gpuRequest = request
        { requestId = RequestId "REQ-GPU-OVER"
        , idempotencyKey = "IDEMP-GPU-OVER"
        , requestedResources = ResourceVector 0 0 3 0 0 0
        }
  gpuSubmitted <- rightOrFail (submitRequest namespaceA "MEMBER-A" 118 gpuRequest gpuLedger)
  gpuApproved <- rightOrFail (approveRequest namespaceA "APPROVER-A" 119 (RequestId "REQ-GPU-OVER") gpuSubmitted)
  assertTrue "vGPU count above virtual capacity is rejected"
    (isLeft (reserveAllocation namespaceA "APPROVER-A" 120 (RequestId "REQ-GPU-OVER") gpuApproved))

  vramLedger <- rightOrFail (newLedger capacity)
  let vramRequest = request
        { requestId = RequestId "REQ-VRAM-OVER"
        , idempotencyKey = "IDEMP-VRAM-OVER"
        , requestedResources = ResourceVector 0 0 0 8193 0 0
        }
  vramSubmitted <- rightOrFail (submitRequest namespaceA "MEMBER-A" 121 vramRequest vramLedger)
  vramApproved <- rightOrFail (approveRequest namespaceA "APPROVER-A" 122 (RequestId "REQ-VRAM-OVER") vramSubmitted)
  assertTrue "vRAM above virtual capacity is rejected"
    (isLeft (reserveAllocation namespaceA "APPROVER-A" 123 (RequestId "REQ-VRAM-OVER") vramApproved))

  exactGpuLedger <- rightOrFail (newLedger capacity)
  let exactGpuRequest = request
        { requestId = RequestId "REQ-GPU-EXACT"
        , idempotencyKey = "IDEMP-GPU-EXACT"
        , requestedResources = ResourceVector 0 0 2 8192 0 0
        }
  exactGpuSubmitted <- rightOrFail (submitRequest namespaceA "MEMBER-A" 124 exactGpuRequest exactGpuLedger)
  exactGpuApproved <- rightOrFail (approveRequest namespaceA "APPROVER-A" 125 (RequestId "REQ-GPU-EXACT") exactGpuSubmitted)
  exactGpuReserved <- rightOrFail (reserveAllocation namespaceA "APPROVER-A" 126 (RequestId "REQ-GPU-EXACT") exactGpuApproved)
  assertEqual "exact vGPU and vRAM capacity can be reserved"
    (ResourceVector 0 0 2 8192 0 0) (committedCapacity exactGpuReserved)
  (exactGpuReleased, _) <- rightOrFail (releaseAllocation namespaceA "SYSTEM" 127 (RequestId "REQ-GPU-EXACT") exactGpuReserved)
  assertEqual "vGPU and vRAM capacity is fully restored after release"
    zeroResources (committedCapacity exactGpuReleased)

  putStrLn "SETA-VH-001 acceptance tests passed."

isLeft :: Either a b -> Bool
isLeft (Left _) = True
isLeft (Right _) = False

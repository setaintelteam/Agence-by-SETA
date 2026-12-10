module TRINE.Arithmetic
  ( addResources
  , subtractResources
  , fitsWithin
  , isNonNegative
  ) where

import SETA.Types (ResourceVector(..))
import TRINE.Numeric.BalancedTernary
  ( add
  , fromIntegerBalanced
  , subtractBT
  , toIntegerBalanced
  )

trineAdd :: Integer -> Integer -> Integer
trineAdd left right =
  toIntegerBalanced (add (fromIntegerBalanced left) (fromIntegerBalanced right))

trineSubtract :: Integer -> Integer -> Integer
trineSubtract left right =
  toIntegerBalanced (subtractBT (fromIntegerBalanced left) (fromIntegerBalanced right))

addResources :: ResourceVector -> ResourceVector -> ResourceVector
addResources a b = ResourceVector
  (trineAdd (vCpu a) (vCpu b))
  (trineAdd (vRamMiB a) (vRamMiB b))
  (trineAdd (vGpu a) (vGpu b))
  (trineAdd (vVramMiB a) (vVramMiB b))
  (trineAdd (storageMiB a) (storageMiB b))
  (trineAdd (networkMbps a) (networkMbps b))

subtractResources :: ResourceVector -> ResourceVector -> ResourceVector
subtractResources a b = ResourceVector
  (trineSubtract (vCpu a) (vCpu b))
  (trineSubtract (vRamMiB a) (vRamMiB b))
  (trineSubtract (vGpu a) (vGpu b))
  (trineSubtract (vVramMiB a) (vVramMiB b))
  (trineSubtract (storageMiB a) (storageMiB b))
  (trineSubtract (networkMbps a) (networkMbps b))

fitsWithin :: ResourceVector -> ResourceVector -> Bool
fitsWithin requested available =
  vCpu requested <= vCpu available &&
  vRamMiB requested <= vRamMiB available &&
  vGpu requested <= vGpu available &&
  vVramMiB requested <= vVramMiB available &&
  storageMiB requested <= storageMiB available &&
  networkMbps requested <= networkMbps available

isNonNegative :: ResourceVector -> Bool
isNonNegative value =
  vCpu value >= 0 &&
  vRamMiB value >= 0 &&
  vGpu value >= 0 &&
  vVramMiB value >= 0 &&
  storageMiB value >= 0 &&
  networkMbps value >= 0

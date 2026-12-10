module TRINE.Numeric.BalancedTernary
  ( Trit(..)
  , BalancedTernary
  , getTrits
  , fromTrits
  , fromIntegerBalanced
  , toIntegerBalanced
  , normalize
  , add
  , subtractBT
  , multiply
  , negateBT
  ) where

import Data.List (foldl')

-- Little-endian trit sequence: the least-significant trit is first.
data Trit = Minus | Zero | Plus
  deriving (Eq, Ord, Show, Enum, Bounded)

newtype BalancedTernary = BalancedTernary { getTrits :: [Trit] }
  deriving (Eq, Show)

tritValue :: Trit -> Integer
tritValue Minus = -1
tritValue Zero  = 0
tritValue Plus  = 1

normalize :: BalancedTernary -> BalancedTernary
normalize (BalancedTernary xs) =
  let trimmed = reverse (dropWhile (== Zero) (reverse xs))
  in BalancedTernary (if null trimmed then [Zero] else trimmed)

fromTrits :: [Trit] -> BalancedTernary
fromTrits = normalize . BalancedTernary

fromIntegerBalanced :: Integer -> BalancedTernary
fromIntegerBalanced 0 = BalancedTernary [Zero]
fromIntegerBalanced value = normalize (BalancedTernary (go value))
  where
    go 0 = []
    go n =
      let remainder = mod n 3
          (digit, quotient) =
            case remainder of
              0 -> (Zero, div n 3)
              1 -> (Plus, div (n - 1) 3)
              _ -> (Minus, div (n + 1) 3)
      in digit : go quotient

toIntegerBalanced :: BalancedTernary -> Integer
toIntegerBalanced (BalancedTernary xs) =
  fst (foldl' step (0, 1) xs)
  where
    step (total, place) digit =
      (total + tritValue digit * place, place * 3)

add :: BalancedTernary -> BalancedTernary -> BalancedTernary
add left right =
  fromIntegerBalanced (toIntegerBalanced left + toIntegerBalanced right)

subtractBT :: BalancedTernary -> BalancedTernary -> BalancedTernary
subtractBT left right =
  fromIntegerBalanced (toIntegerBalanced left - toIntegerBalanced right)

multiply :: BalancedTernary -> BalancedTernary -> BalancedTernary
multiply left right =
  fromIntegerBalanced (toIntegerBalanced left * toIntegerBalanced right)

negateBT :: BalancedTernary -> BalancedTernary
negateBT value = fromIntegerBalanced (negate (toIntegerBalanced value))

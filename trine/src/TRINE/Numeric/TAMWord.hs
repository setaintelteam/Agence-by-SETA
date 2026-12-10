module TRINE.Numeric.TAMWord
  ( TAMWord
  , tamWidth
  , tamMaximum
  , tamMinimum
  , toTAMWord
  , fromTAMWord
  , tamAdd
  , tamMultiply
  ) where

import TRINE.Numeric.BalancedTernary
  ( BalancedTernary
  , Trit(..)
  , fromIntegerBalanced
  , fromTrits
  , toIntegerBalanced
  )

newtype TAMWord = TAMWord [Trit]
  deriving (Eq, Show)

tamWidth :: Int
tamWidth = 27

tamMaximum :: Integer
tamMaximum = div (3 ^ tamWidth - 1) 2

tamMinimum :: Integer
tamMinimum = negate tamMaximum

toTAMWord :: Integer -> Either String TAMWord
toTAMWord value
  | value < tamMinimum || value > tamMaximum = Left "TAM 27-trit word overflow"
  | otherwise =
      let BalancedTernary digits = fromIntegerBalanced value
          padded = take tamWidth (digits ++ repeat Zero)
      in Right (TAMWord padded)

fromTAMWord :: TAMWord -> Integer
fromTAMWord (TAMWord digits) = toIntegerBalanced (fromTrits digits)

tamAdd :: TAMWord -> TAMWord -> Either String TAMWord
tamAdd left right = toTAMWord (fromTAMWord left + fromTAMWord right)

tamMultiply :: TAMWord -> TAMWord -> Either String TAMWord
tamMultiply left right = toTAMWord (fromTAMWord left * fromTAMWord right)

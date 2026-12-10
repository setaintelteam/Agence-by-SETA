module Main (main) where

import Control.Monad (unless)
import System.Exit (exitFailure)
import TRINE.Numeric.BalancedTernary
import TRINE.Numeric.TAMWord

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

main :: IO ()
main = do
  mapM_ roundTrip [-10000 .. 10000]
  assertEqual "zero canonical form" [Zero] (getTrits (fromIntegerBalanced 0))
  assertEqual "negative one" [Minus] (getTrits (fromIntegerBalanced (-1)))
  assertEqual "positive one" [Plus] (getTrits (fromIntegerBalanced 1))
  assertEqual "trailing zero normalization" [Plus] (getTrits (fromTrits [Plus, Zero, Zero]))
  assertEqual "balanced addition" 7
    (toIntegerBalanced (add (fromIntegerBalanced 4) (fromIntegerBalanced 3)))
  assertEqual "balanced subtraction" (-7)
    (toIntegerBalanced (subtractBT (fromIntegerBalanced 4) (fromIntegerBalanced 11)))
  assertEqual "balanced multiplication" (-42)
    (toIntegerBalanced (multiply (fromIntegerBalanced (-6)) (fromIntegerBalanced 7)))
  assertEqual "balanced negation" 19
    (toIntegerBalanced (negateBT (fromIntegerBalanced (-19))))
  assertEqual "TAM maximum round trip" tamMaximum (roundTripWord tamMaximum)
  assertEqual "TAM minimum round trip" tamMinimum (roundTripWord tamMinimum)
  assertTrue "TAM positive overflow rejected" (isLeft (toTAMWord (tamMaximum + 1)))
  assertTrue "TAM negative overflow rejected" (isLeft (toTAMWord (tamMinimum - 1)))
  assertTrue "TAM addition overflow rejected" $
    case (toTAMWord tamMaximum, toTAMWord 1) of
      (Right a, Right b) -> isLeft (tamAdd a b)
      _ -> False
  assertTrue "TAM multiplication overflow rejected" $
    case (toTAMWord tamMaximum, toTAMWord 2) of
      (Right a, Right b) -> isLeft (tamMultiply a b)
      _ -> False
  putStrLn "TRINE arithmetic tests passed."

roundTrip :: Integer -> IO ()
roundTrip value =
  assertEqual ("round trip " ++ show value) value
    (toIntegerBalanced (fromIntegerBalanced value))

roundTripWord :: Integer -> Integer
roundTripWord value =
  case toTAMWord value of
    Right word -> fromTAMWord word
    Left _ -> 0

isLeft :: Either a b -> Bool
isLeft (Left _) = True
isLeft (Right _) = False

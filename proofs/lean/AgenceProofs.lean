namespace AgenceProofs

/-- A small closed arithmetic proposition checked by Lean's kernel. -/
theorem two_plus_two : 2 + 2 = 4 := by
  decide

/-- Addition by zero on the right preserves a natural number. -/
theorem add_zero_right (n : Nat) : n + 0 = n :=
  Nat.add_zero n

/-- Natural-number addition is commutative. -/
theorem add_commutative (a b : Nat) : a + b = b + a :=
  Nat.add_comm a b

/-- Natural-number multiplication by one preserves a natural number. -/
theorem multiply_one (n : Nat) : n * 1 = n :=
  Nat.mul_one n

/-- Natural-number addition is associative. -/
theorem add_associative (a b c : Nat) : (a + b) + c = a + (b + c) :=
  Nat.add_assoc a b c

end AgenceProofs

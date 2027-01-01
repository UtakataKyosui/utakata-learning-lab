---- MODULE Attempt ----
EXTENDS Naturals, FiniteSets
CONSTANT Questions
VARIABLES submitted, assessed, score
vars == <<submitted, assessed, score>>
Init == /\ submitted = {}
        /\ assessed = {}
        /\ score = 0
Submit(q) == /\ q \in Questions
             /\ q \notin submitted
             /\ submitted' = submitted \cup {q}
             /\ UNCHANGED <<assessed, score>>
Assess(q) == /\ q \in submitted \ assessed
             /\ assessed' = assessed \cup {q}
             /\ score' = score + 1
             /\ UNCHANGED submitted
Retry(q) == /\ q \in submitted
            /\ UNCHANGED vars
Next == \E q \in Questions: Submit(q) \/ Assess(q) \/ Retry(q)
Spec == Init /\ [][Next]_vars
TypeOK == /\ submitted \subseteq Questions
          /\ assessed \subseteq Questions
          /\ score \in Nat
NoDoubleAssessment == score = Cardinality(assessed)
OnlySubmittedAssessed == assessed \subseteq submitted
====

---
name: learning-experience-design
description: Design or review Learning Lab diagnostic, practice, explanation, review, and knowledge-map experiences. Use when changing curriculum, question UX, mastery signals, feedback, or learning progress; skip for unrelated infrastructure.
---

# Learning Experience Design

## Goal

Help learners move from recognizing an answer to being able to explain it and apply it in an implementation. The app is a learning tool, not a certification, score predictor, or high-stakes exam.

## Design workflow

1. Define one observable learning objective per item: what the learner can **explain**, **predict**, or **implement**.
2. Map it to a knowledge domain and prerequisites without treating certification syllabi as the learning model. Use a stable ID and content version if material is stored. A topic map should show relationships and reveal detail on demand.
3. Ask a meaningful original question with plausible distractors. Avoid trick wording, accidental answer cues, answer leakage in the question UI, unsupported claims, recycled protected questions or false attribution.
4. Capture the learner's answer and optional self-assessed confidence separately. The MVP's three confidence choices should not be interpreted as objective mastery. Use later explanations, repeated practice, and demonstrated implementation to assess understanding.
5. After submission give clear, supportive feedback: correct answer, why, what misconception an incorrect answer signals, and a practical exercise. A confident error, uncertain correct answer, or guessed answer is a review candidate, not a character judgment.
6. For review design, offer spaced retrieval and re-diagnosis as flexible possibilities; use a new equivalent problem to check transfer rather than just showing the same answer repeatedly. State when an interval or mastery estimate is a heuristic rather than evidence.
7. Keep the next useful action prominent. One primary task per screen, progressive disclosure, explicit progress labels, readable text, plain Japanese. Do not use timers, streak pressure, shame, forced gamification or motion that obstructs reading unless specifically justified by the requested product.

## Required review evidence

- **Content:** objective, question, answer, plausible distractors, explanation and practical task agree. Cite primary documentation where technical facts are current. Separate original examples from external material.
- **Interaction:** answers and confidence can be selected with keyboard/touch; submission state prevents accidental duplicate actions; network errors offer recovery; results and state changes can be perceived without color alone. Check focus, labels, status messages and reduced motion.
- **Flow:** use Playwright to walk from question to feedback to next question and review candidates on desktop and mobile; capture genuine screenshots when visual design changes. Test with synthetic data, not personal learning records.
- **Data:** future persistent learner data must be isolated, editable or deletable, and kept private by default. Never publish study history or send free-text answers to external AI without explicit authorization.

## References

Use the [IES practice guide on organizing instruction and study](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf) for the principles of retrieval, self-assessment and review. Apply them as design guidance, not a claim that a specific app or schedule guarantees improvement. For accessibility, use [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and the project's Web Design Guidelines / better-accessibility skills.

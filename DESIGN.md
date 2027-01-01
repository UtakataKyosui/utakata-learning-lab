# Design direction

The existing MVP uses a calm deep-ocean workspace. The design should feel like a focused study desk, not a portfolio hero or an overdecorated dashboard. Preserve the current accessible reading experience while future design changes evolve the system deliberately.

- **Surface:** dark ink background and restrained blue-green accents. Current CSS is the source of truth until a token design is explicitly implemented.
- **Hierarchy:** question text, choices, confidence, primary action, feedback; keep question and action easy to locate.
- **Typography:** comfortable Japanese line length, stable spacing, readable secondary text; avoid low-contrast decoration.
- **Behavior:** feedback communicates correctness with text and accessible status, not just color or animation. Motion should not interrupt reading; respect reduced motion.
- **Responsive:** mobile keeps the same content and interaction order. Test at 320px, 390px and desktop widths.
- **Evidence:** use Playwright screenshots and real input behavior; evaluate keyboard, zoom, loading, empty and error states. The desired visual direction is not a claim that all these cases are implemented or already verified.

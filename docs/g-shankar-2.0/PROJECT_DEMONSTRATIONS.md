# Project demonstrations

These readings describe the local teaching models. Historical results and limitations remain in the source case studies. Each path starts with /projects/ and supports #demo.

| Canonical ID | Controls and expected example | Scope |
| --- | --- | --- |
| event-based-star-tracking | Drag or use yaw, tilt and frame width. 37% gives 20 stars and 65% gives 72 at the initial orientation. Compare sensor projection and optional 3D observer. | Seeded orthographic sky, no event processing or Wahba estimation. |
| ownerpilot-ai-operating-copilot | B has no price. A mismatches 32 GB. C gives $272 for four. Changing to five clears approval and shows $340. | Fictional subtotal, no order or model call. |
| vision-guided-diff-physics | Drag or enter coordinates and flip the elbow. At 270, 32 mm the miss exceeds 38 mm. | Analytic two-link IK, 130 and 102 mm links. No joint limits or collision model. Original Panda evidence is simulated. |
| adaptive-digital-assistant | Save Python, draft MATLAB, ask, replace, forget. Reports approved count and revision on retrieval. | Ephemeral state, no private storage or service. |
| mission-x-citycar | Block route to change 16 to 18 steps. Tap cells or press arrows and Space. Drive or clear. | Orthogonal A* with Manhattan heuristic. The project uses a ROS 2 waypoint graph. |
| autonomous-drone-navigation | Compare proportional gain 1.4 with 0.6 at 15 cm/s, integral gain 0.32. The first finishes within 5 cm. | Eight-second lateral PI example with a prescribed descent. |
| automated-goalie | Adjust launch slope, observations and noise. 5 px noise gives about 34 px prediction error. Zero noise gives near zero. | Seeded observations and a quadratic fit with limited paddle travel. |
| sp500-deep-learning-forecasting | Set recent weight to 57% then 80%. Direction matches change from 5 to 4 of 15. | Synthetic returns and three-observation rule only. |

To add work, export the project in src/data, supply a canonical catalog entry, add the typed model with defaults and controls, update the independent mapping check in src/labs/validate.ts and add keyboard and numerical regression cases. Supply a reviewed answer, links and diagram captions. Regenerate stills with npm run figures and run npm run validate before the full test plan.

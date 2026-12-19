# Robotic Videography

[Watch all six films](https://mingyuli.com/robotic-videography/) · [Mingyu Li](https://mingyuli.com/)

A wheeled camera robot follows a walking subject, loses sight of them at a corner and moves from a rear shot to a front view. The films were recorded in NVIDIA Isaac Sim. Switch between the onboard camera, the observer and a synchronized inset. Select a chapter to replay a specific moment.

[![A simulated camera robot passing a walker](media/corner-outside.webp)](https://mingyuli.com/robotic-videography/)

| Film | Question |
|---|---|
| The blind turn | Can the camera recover a walker who stops out of sight and starts again? |
| Half orbit | Can a moving camera circle someone who has just stopped? |
| Moving pass | Can the robot overtake a person who keeps walking? |
| Rear follow | How does the same walk look with a different camera path? |
| Stop in hiding | What happens if the walker stays behind the pillar? |
| Stop and go | Can the camera respond to two stops on a straight path? |

## About this site

The recordings show a kinematic model with a three-axis gimbal. The project evaluates camera motion and framing in simulation. It does not establish physical balance or hardware performance.

This repository contains the static viewer and presentation media. The site runs without a build step. To preview it, run `python -m http.server 8000` at the repository root and open [localhost](http://localhost:8000/).

## Credits

The films use NVIDIA Isaac Sim and a simulated walker. The robot rendering adapts the [LimX Dynamics TRON 1 description](https://github.com/limxdynamics/tron1-robot-description/tree/106a2c6b9549fc9d0d9728d3468ecade141a9991) with different materials, wheel details, a sensor deck and a three-axis camera mount. The [upstream license](LICENSE-LimX.txt) applies to the original model. This repository contains no downloadable rig or character models.

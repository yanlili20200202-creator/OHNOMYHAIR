# OHNOMYHAIR
A FUNNY SKETCH

In this experiment I explored how machine seeing through optical flow can be translated into generative visuals. Optical flow detects movement by analysing differences between consecutive frames from a webcam. Instead of recognising objects or people, the system only measures motion vectors. I was interested in how this abstract perception of movement could influence visual structures.

The project is based on two main code components. In flow.js, the FlowCalculator class analyses camera frames and produces motion vectors (u and v). In sketch.js, these values are used to control a generative drawing system.

The visual idea came from a personal observation. When washing my hair, I noticed that more and more strands were falling out, and the way the hair flowed and spiralled into the drain created an interesting movement pattern. This dynamic inspired the spiral structure in my sketches.

During development, the circles evolved into a spiral form with hair-like lines growing outward. Each point on the spiral generates several fibre-like lines that continuously change length and direction. The animation is driven by sine and cosine functions combined with optical flow data from the webcam. As the user moves in front of the camera, the motion influences the spiral’s phase, causing the structure to shift and the “hair” to expand or contract.


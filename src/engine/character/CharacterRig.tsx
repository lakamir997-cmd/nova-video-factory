import React from "react";
import { FaceExpression, RigFrame, EXPRESSION_SHAPES } from "./rig";

type CharacterRigProps = {
  frame: RigFrame;
  accent?: string;
  scale?: number;
};

/** Lightweight SVG actor renderer. Parent controls world transform and camera. */
export const CharacterRig: React.FC<CharacterRigProps> = ({
  frame,
  accent = "#e3a15f",
  scale = 1,
}) => {
  const j = frame.joints;
  const face = EXPRESSION_SHAPES[frame.expression as FaceExpression];
  const direction = frame.facing === "right" ? 1 : -1;
  const segment = (a: {x:number;y:number}, b: {x:number;y:number}, width: number, color: string) => (
    <line x1={a.x} y1={a.y} x2={b.x} y2={b.y}
      stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
  );

  return (
    <g transform={`scale(${scale * direction} ${scale})`}>
      <ellipse cx={j.root.x} cy={j.root.y + 12} rx="43" ry="9" fill="#07111d" opacity=".22" />
      {segment(j.hipL, j.kneeL, 20, "#f0eee9")}
      {segment(j.kneeL, j.footL, 17, "#f0eee9")}
      {segment(j.hipR, j.kneeR, 20, "#f0eee9")}
      {segment(j.kneeR, j.footR, 17, "#f0eee9")}
      <path d={`M${j.footL.x - 10} ${j.footL.y} q-8 8 2 12 q18 5 30 -4`}
        fill="#d8e3e8" stroke="#172638" strokeWidth="4" />
      <path d={`M${j.footR.x - 10} ${j.footR.y} q-8 8 2 12 q18 5 30 -4`}
        fill="#d8e3e8" stroke="#172638" strokeWidth="4" />
      <path d={`M${j.shoulderL.x} ${j.shoulderL.y} Q${j.neck.x} ${j.neck.y + 34} ${j.shoulderR.x} ${j.shoulderR.y} L${j.hipR.x} ${j.hipR.y - 5} Q${j.root.x} ${j.root.y + 18} ${j.hipL.x} ${j.hipL.y - 5}Z`}
        fill="#263b55" stroke="#0b192a" strokeWidth="6" strokeLinejoin="round" />
      <path d={`M${j.neck.x - 13} ${j.neck.y + 8} L${j.neck.x} ${j.neck.y + 34} L${j.neck.x + 13} ${j.neck.y + 8}`}
        fill="#e8edf0" />
      <path d={`M${j.neck.x - 5} ${j.neck.y + 15} L${j.neck.x} ${j.neck.y + 30} L${j.neck.x + 5} ${j.neck.y + 15}`}
        fill={accent} />
      {segment(j.shoulderL, j.elbowL, 16, "#263b55")}
      {segment(j.elbowL, j.handL, 14, "#263b55")}
      {segment(j.shoulderR, j.elbowR, 16, "#263b55")}
      {segment(j.elbowR, j.handR, 14, "#263b55")}
      <circle cx={j.handL.x} cy={j.handL.y} r="8" fill="#f2d5bd" />
      <circle cx={j.handR.x} cy={j.handR.y} r="8" fill="#f2d5bd" />
      <circle cx={j.head.x} cy={j.head.y} r="39" fill="#f2d5bd" stroke="#182638" strokeWidth="6" />
      <path d={`M${j.head.x - 38} ${j.head.y - 7} Q${j.head.x - 35} ${j.head.y - 48} ${j.head.x + 4} ${j.head.y - 43} Q${j.head.x + 39} ${j.head.y - 41} ${j.head.x + 37} ${j.head.y - 8} Q${j.head.x + 9} ${j.head.y - 29} ${j.head.x - 8} ${j.head.y - 25}Z`}
        fill="#202b3c" />
      <g transform={`translate(${j.head.x} ${j.head.y})`}>
        <ellipse cx={direction * 14} cy="-2" rx="4" ry={5 * face.eyeScaleY} fill="#172638" />
        <ellipse cx={direction * -11} cy="-2" rx="4" ry={5 * face.eyeScaleY} fill="#172638" />
        <path d={`M${direction * 5} 15 Q${direction * 13} ${15 + face.mouthCurve * 7} ${direction * 21} 15`}
          fill="none" stroke="#9e6655" strokeWidth={3 + face.mouthOpen * 2} strokeLinecap="round" />
        <path d={`M${direction * 5} -13 l${direction * 8} ${-face.browTilt / 3}`}
          stroke="#493b37" strokeWidth="3" strokeLinecap="round" />
      </g>
    </g>
  );
};

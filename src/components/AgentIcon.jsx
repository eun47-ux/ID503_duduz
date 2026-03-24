import React from 'react';

// 고글리 아이눈 (흰 바탕 + 까만 동공)
// 다양한 시선(look) 방향 지원
const Eye = ({ cx, cy, look = 'center' }) => {
  let px = cx, py = cy;
  if(look === 'left') px -= 1.4;
  if(look === 'right') px += 1.4;
  if(look === 'up') py -= 1.4;
  if(look === 'down') py += 1.4;
  if(look === 'up-right') { px += 1.2; py -= 1.2; }
  if(look === 'up-left') { px -= 1.2; py -= 1.2; }
  if(look === 'down-right') { px += 1.2; py += 1.2; }
  if(look === 'down-left') { px -= 1.2; py += 1.2; }
  
  return (
    <g>
      <circle cx={cx} cy={cy} r="3" fill="#ffffff" />
      <circle cx={px} cy={py} r="1.5" fill="#111827" />
    </g>
  );
}

const Eyes = ({ look = 'center', spread = 8, yOffset = -2, type }) => {
  if (type === 'cross') {
    return (
      <g>
        <Eye cx={-spread/2} cy={yOffset} look="right" />
        <Eye cx={spread/2} cy={yOffset} look="left" />
      </g>
    );
  }
  return (
    <g>
      <Eye cx={-spread/2} cy={yOffset} look={look} />
      <Eye cx={spread/2} cy={yOffset} look={look} />
    </g>
  );
};

export default function AgentIcon({ agentId, color, size = 64, className = '' }) {
  const renderShape = () => {
    switch (agentId) {
      case 'career': // #20 (Blue Oval) - Looking left
        return (
          <>
            <ellipse cx="0" cy="0" rx="9" ry="14" fill={color} />
            <Eyes look="left" spread={6} yOffset={-3} />
          </>
        );

      case 'health': // #07 (Green Spiky Puff 10-point) - Looking down-left
        return (
          <>
            <g fill={color}>
              <circle cx="0" cy="0" r="9" />
              {Array.from({length: 10}).map((_, i) => (
                <circle key={i} cx={10 * Math.cos(i * Math.PI / 5)} cy={10 * Math.sin(i * Math.PI / 5)} r="4" />
              ))}
            </g>
            <Eyes look="down-left" spread={7} yOffset={-1} />
          </>
        );

      case 'social': // #01 (Yellow 3-bump) - Looking right
        return (
          <>
            <g fill={color}>
              <circle cx="-11" cy="0" r="5" />
              <circle cx="0" cy="0" r="6" />
              <circle cx="11" cy="0" r="5" />
              <rect x="-11" y="-5" width="22" height="10" />
            </g>
            <Eyes look="right" spread={14} yOffset={0} />
          </>
        );

      case 'love': // #03 (Pink Ghost) - Looking down-right
        return (
          <>
            <path d="M -11,9 L -11,0 A 11,11 0 0,1 11,0 L 11,9 A 2.75,2.75 0 0,0 5.5,9 A 2.75,2.75 0 0,1 0,9 A 2.75,2.75 0 0,0 -5.5,9 A 2.75,2.75 0 0,1 -11,9 Z" fill={color} />
            <Eyes look="down-right" spread={8} yOffset={-2} />
          </>
        );

      case 'family': // #24 (Red Clover) - Cross-eyed
        return (
          <>
             <g fill={color}>
              <circle cx="-5" cy="-5" r="7" />
              <circle cx="5" cy="-5" r="7" />
              <circle cx="-5" cy="5" r="7" />
              <circle cx="5" cy="5" r="7" />
              <rect x="-5" y="-12" width="10" height="24" />
              <rect x="-12" y="-5" width="24" height="10" />
            </g>
            <Eyes type="cross" spread={8} yOffset={0} />
          </>
        );

      case 'selfcare': // #30 (Light Blue Cloud) - Looking right
        return (
          <>
            <g fill={color}>
              <circle cx="-6" cy="3" r="6" />
              <circle cx="6" cy="3" r="7" />
              <circle cx="-1" cy="-4" r="8" />
              <circle cx="-9" cy="-2" r="5" />
              <circle cx="8" cy="-2" r="5" />
              <path d="M -6,-2 L 6,-2 L 6,10 L -6,10 Z" />
            </g>
            <Eyes look="right" spread={7} yOffset={2} />
          </>
        );

      case 'fun': // #17 (Orange 8-point Star) - Looking down
        return (
          <>
            <path d="M 0,-15 L 3,-5 L 11,-11 L 5,-3 L 15,0 L 5,3 L 11,11 L 3,5 L 0,15 L -3,5 L -11,11 L -5,3 L -15,0 L -5,-3 L -11,-11 L -3,-5 Z" fill={color} strokeLinejoin="round" />
            <Eyes look="down" spread={6} yOffset={0} />
          </>
        );

      case 'none': // 기존 이미 파싱된 일정 처리 - 눈알 없이 밋밋한 작은 원
        return <circle cx="0" cy="0" r="10" fill={color} />;

      default:
        return (
          <>
            <circle cx="0" cy="0" r="10" fill={color} />
            <Eyes look="center" spread={8} yOffset={-2} />
          </>
        );
    }
  };

  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="-16 -16 32 32" 
      className={className} 
      style={{ overflow: 'visible' }}
    >
      {renderShape()}
    </svg>
  );
}

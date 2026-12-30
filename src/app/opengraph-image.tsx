import { ImageResponse } from 'next/og';

export const alt = 'Workflow Labs — Small tools. Big workflow wins.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 80, background: 'linear-gradient(135deg,#ffffff 0%,#f6f5fa 55%,#efe6ff 100%)', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: 'linear-gradient(135deg,#8b5cf6,#6d28ff 55%,#4c12d9)' }} />
          <div style={{ fontSize: 40, fontWeight: 700, color: '#0f0d17', display: 'flex' }}>Workflow<span style={{ color: '#6d28ff', marginLeft: 10 }}>Labs</span></div>
        </div>
        <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -4, color: '#0f0d17', marginTop: 48, lineHeight: 1 }}>Small tools.</div>
        <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -4, color: '#6d28ff', lineHeight: 1.05 }}>Big workflow wins.</div>
        <div style={{ fontSize: 30, color: '#6b6880', marginTop: 32 }}>Figma plugins that remove the busywork · workflowlabs.store</div>
      </div>
    ),
    size,
  );
}

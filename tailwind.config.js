export default { content: ['./index.html', './src/**/*.{ts,tsx}'], theme: { extend: {
  colors: {
    teal: { 50:'#f1f7f7',100:'#e5f0ef',200:'#c8e0dd',300:'#a3cbc6',400:'#6baaa3',500:'#168c83',600:'#13766f',700:'#17655f',800:'#17324d',900:'#17324d',950:'#10283e' },
    amber: { 50:'#fff9ef',100:'#fff1d9',200:'#f6dfb9',300:'#f1c985',400:'#e99b36',500:'#db8a2d',600:'#bd7126',700:'#92551f',800:'#73451e',900:'#603b1d',950:'#422712' },
    slate: { 50:'#f7f9fc',100:'#f1f4f8',200:'#e5eaf0',300:'#d7dee7',400:'#b8c3d0',500:'#8c98a8',600:'#718096',700:'#526172',800:'#344454',900:'#202b38',950:'#15202b' }
  }, fontFamily: { sans: ['Inter','Noto Sans Kannada','ui-sans-serif','system-ui'] }
} }, plugins: [] };

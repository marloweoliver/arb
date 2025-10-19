# Bloomberg Terminal Style Guide

## Color Palette

### Primary Colors
- **Background**: `#000000` (Black)
- **Primary Text**: `#fb923c` (Orange-400)
- **Header Bar**: `#f97316` (Orange-500)
- **Header Text**: `#000000` (Black on orange background)

### Accent Colors
- **Borders**: `#ea580c` (Orange-600)
- **Secondary Background**: `#111827` (Gray-900)
- **Tertiary Background**: `#030712` (Gray-950)
- **Hover Background**: `#1f2937` (Gray-800)

### Data Colors
- **Positive/Profit**: `#4ade80` (Green-400)
- **Negative/Loss**: `#f87171` (Red-400)
- **Ticker Symbols**: `#22d3ee` (Cyan-400)
- **Numeric Data**: `#ffffff` (White)
- **Volume Data**: `#60a5fa` (Blue-400)
- **Beta/Volatility**: `#c084fc` (Purple-400)
- **Neutral/Gray**: `#9ca3af` (Gray-400)

### Status Colors
- **Live/Active**: `#b91c1c` (Red-700)
- **Syncing**: `#15803d` (Green-700)
- **Working Orders**: `#facc15` (Yellow-400)
- **Filled Orders**: `#4ade80` (Green-400)
- **Partial Orders**: `#60a5fa` (Blue-400)

### Action Buttons
- **Buy/Long**: `#15803d` (Green-700) → `#166534` (Green-800 hover)
- **Sell/Short**: `#b91c1c` (Red-700) → `#991b1b` (Red-800 hover)
- **Primary Action**: `#ea580c` (Orange-600) → `#c2410c` (Orange-700 hover)
- **Cancel/Remove**: `#b91c1c` (Red-700) → `#991b1b` (Red-800 hover)
- **Info/Secondary**: `#2563eb` (Blue-600) → `#1d4ed8` (Blue-700 hover)

## Typography

### Font Family
```css
font-family: 'ui-monospace', 'SFMono-Regular', 'SF Mono', 'Menlo', 'Consolas', 'Liberation Mono', monospace;
```

### Font Sizes
- **Base Text**: `text-sm` (14px / 0.875rem)
- **Extra Small**: `text-xs` (12px / 0.75rem)
- **Large Headers**: `text-lg` (18px / 1.125rem)
- **Extra Large**: `text-xl` (20px / 1.25rem)

### Font Weights
- **Normal**: `font-normal` (400)
- **Bold/Headers**: `font-bold` (700)
- **Section Headers**: `font-bold` on orange-500 background

## Layout Structure

### Header Bar
```tsx
<div className="bg-orange-500 text-black px-4 py-1 flex items-center justify-between text-xs font-bold">
  <div className="flex items-center space-x-4">
    <span className="bg-black text-orange-400 px-2 py-1">APP NAME</span>
    <span>EXCHANGE NAME</span>
    <span className="text-red-700">STATUS</span>
  </div>
  <div className="flex items-center space-x-4">
    <span>USER: USERNAME</span>
    <span>DATE TIME</span>
  </div>
</div>
```

### Tab Navigation
```tsx
<div className="bg-gray-900 border-b border-orange-600 px-4 py-2">
  <div className="flex space-x-1">
    <button className={`px-3 py-1 text-xs font-bold border ${
      active 
        ? 'bg-orange-500 text-black border-orange-500' 
        : 'bg-black text-orange-400 border-orange-600 hover:bg-orange-900'
    }`}>
      <span className="mr-1">1</span>TAB NAME
    </button>
  </div>
</div>
```

### Control Panel
```tsx
<div className="bg-gray-900 border border-orange-600 p-3 mb-2">
  <div className="grid grid-cols-4 gap-2 text-xs">
    <div>
      <div className="text-orange-300 mb-1">LABEL</div>
      <input className="w-full bg-black border border-orange-600 px-2 py-1 text-orange-400 focus:border-yellow-400 focus:outline-none" />
    </div>
  </div>
</div>
```

### Data Tables
```tsx
<div className="bg-black border border-orange-600">
  <div className="bg-orange-500 text-black px-2 py-1 text-xs font-bold">
    TABLE HEADER - COUNT
  </div>
  <table className="w-full text-xs">
    <thead className="bg-gray-800 text-orange-300">
      <tr>
        <th className="px-2 py-1 text-left border-r border-orange-600 cursor-pointer hover:bg-gray-700">
          COLUMN ▲
        </th>
      </tr>
    </thead>
    <tbody>
      <tr className="hover:bg-gray-900 bg-gray-950">
        <td className="px-2 py-1 border-r border-gray-700 text-cyan-400 font-bold">
          DATA
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

## UI Components

### Input Fields
```tsx
<input
  type="text"
  className="w-full bg-black border border-orange-600 px-2 py-1 text-orange-400 focus:border-yellow-400 focus:outline-none uppercase"
  placeholder="PLACEHOLDER"
/>
```

### Select Dropdowns
```tsx
<select className="w-full bg-black border border-orange-600 px-2 py-1 text-orange-400 focus:border-yellow-400 focus:outline-none">
  <option value="val">LABEL</option>
</select>
```

### Primary Buttons
```tsx
<button className="bg-orange-600 hover:bg-orange-700 text-black px-2 py-1 font-bold text-xs">
  ACTION
</button>
```

### Buy Buttons
```tsx
<button className="bg-green-700 hover:bg-green-800 text-white px-2 py-1 font-bold text-xs">
  BUY
</button>
```

### Sell Buttons
```tsx
<button className="bg-red-700 hover:bg-red-800 text-white px-2 py-1 font-bold text-xs">
  SELL
</button>
```

### Status Badges
```tsx
<span className="px-1 font-bold text-xs text-green-400">
  FILLED
</span>
```

### Read-only Display Fields
```tsx
<div className="bg-gray-800 border border-gray-600 px-2 py-1 text-green-400 h-7 flex items-center">
  VALUE
</div>
```

## Table Design Patterns

### Alternating Row Colors
```tsx
<tr className={`hover:bg-gray-900 ${index % 2 === 0 ? 'bg-gray-950' : 'bg-black'}`}>
```

### Sortable Column Headers
```tsx
<th
  onClick={() => handleSort('column')}
  className="px-2 py-1 text-left border-r border-orange-600 cursor-pointer hover:bg-gray-700"
>
  COLUMN NAME {sortKey === 'column' && (sortAsc ? '▲' : '▼')}
</th>
```

### Color-Coded Numeric Data
```tsx
<td className={`px-2 py-1 border-r border-gray-700 text-right font-bold ${
  value > 0 ? 'text-green-400' : value < 0 ? 'text-red-400' : 'text-gray-400'
}`}>
  {value > 0 ? '+' : ''}{formatCurrency(value)}
</td>
```

## Data Formatting

### Currency Display
```typescript
const formatCurrency = (input: number | bigint, compact = true) => {
  if (compact) {
    if (Math.abs(Number(input)) >= 1000000) 
      return `${(Number(input) / 1000000).toFixed(2)}M`;
    if (Math.abs(Number(input)) >= 1000) 
      return `${(Number(input) / 1000).toFixed(1)}K`;
  }
  return Number(input).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};
```

### Percentage Display
```typescript
const formatPercent = (value: number) => {
  return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
};
```

### Timestamp Display
```typescript
const formatTime = (date: Date) => {
  return date.toLocaleTimeString(); // HH:MM:SS
};
```

## Status Indicators

### Live Status
```tsx
<span className={`${refreshing ? 'text-green-700 animate-pulse' : 'text-red-700'}`}>
  {refreshing ? 'SYNC' : 'LIVE'}
</span>
```

### Order Status
```tsx
<span className={`px-1 font-bold text-xs ${
  status === 'FILLED' ? 'text-green-400'
  : status === 'WORKING' ? 'text-yellow-400'
  : status === 'PARTIAL' ? 'text-blue-400'
  : 'text-red-400'
}`}>
  {status}
</span>
```

## Text Conventions

### All Labels and Headers
- **ALWAYS UPPERCASE**
- Use abbreviated forms where appropriate (QTY, NOTIONAL, CXEL)

### Common Abbreviations
- **QTY**: Quantity
- **NOTIONAL**: Total value
- **CXEL**: Cancel
- **TRD**: Trade
- **CHG**: Change
- **VOL**: Volume
- **P&L**: Profit & Loss
- **ACT**: Action
- **AVG**: Average

### Financial Terminology
- Use "BUY" and "SELL" not "Long" and "Short"
- Use "WORKING" not "Pending"
- Use "FILLED" not "Completed"
- Use "BLOTTER" for order history
- Use "SIDE" for buy/sell direction
- Use "TICKER" or "SYMBOL" for identifiers

## Spacing & Layout

### Grid Layouts
```tsx
<div className="grid grid-cols-4 gap-2 text-xs">
  {/* Columns */}
</div>
```

### Flex Layouts
```tsx
<div className="flex items-center justify-between">
  {/* Content */}
</div>
```

### Padding Standards
- **Container**: `p-2` (8px) or `p-3` (12px)
- **Table Cells**: `px-2 py-1` (horizontal: 8px, vertical: 4px)
- **Buttons**: `px-2 py-1` or `px-3 py-1`
- **Inputs**: `px-2 py-1`

### Gaps
- **Small Gap**: `gap-1` (4px)
- **Medium Gap**: `gap-2` (8px)
- **Large Gap**: `gap-4` (16px)

## Borders

### Primary Borders
```css
border border-orange-600
```

### Table Borders
```css
border-r border-orange-600  /* Column separator */
border-r border-gray-700     /* Row data separator */
border-t border-orange-600   /* Bottom status bar */
```

### Border Widths
- **Default**: `border` (1px)
- **Heavy**: `border-2` (2px) - use sparingly
- **Bottom Only**: `border-b`
- **Right Only**: `border-r`

## Interactive States

### Hover Effects
```tsx
className="hover:bg-gray-900"          // Table rows
className="hover:bg-orange-700"        // Orange buttons
className="hover:bg-gray-700"          // Table headers
className="hover:bg-green-800"         // Buy buttons
className="hover:bg-red-800"           // Sell buttons
```

### Focus States
```tsx
className="focus:border-yellow-400 focus:outline-none"
```

### Active Tab State
```tsx
className={active ? 'bg-orange-500 text-black' : 'bg-black text-orange-400'}
```

## Responsive Behavior

### Grid Responsiveness
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
```

### Overflow Handling
```tsx
<div className="overflow-x-auto">
  <table className="w-full">
    {/* Table content */}
  </table>
</div>
```

## Accessibility

### Cursor States
- **Clickable**: `cursor-pointer`
- **Disabled**: `cursor-not-allowed`
- **Default**: No cursor class needed

### User Select
- **Headers**: `user-select: none` (prevent text selection on sort headers)
- **Data**: Allow default selection

## Modal/Overlay Pattern

```tsx
<div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
  <div className="bg-gray-900 border border-orange-600 p-4 max-w-md w-full mx-4">
    <div className="bg-orange-500 text-black px-2 py-1 text-xs font-bold mb-3">
      MODAL TITLE
    </div>
    {/* Modal content */}
  </div>
</div>
```

## Empty States

```tsx
{items.length === 0 && (
  <div className="p-4 text-center text-gray-500">
    NO DATA - DESCRIPTION OF HOW TO ADD DATA
  </div>
)}
```

## Animation

### Pulse Effect
```tsx
className="animate-pulse"  // For loading/syncing states
```

### Minimal Animations
- Avoid excessive animations
- Use subtle transitions for state changes
- Pulse animation for live data updates only

## Best Practices

1. **Always use monospace font** for terminal aesthetic
2. **Keep information density high** - minimize whitespace
3. **Use uppercase** for all labels, headers, and buttons
4. **Abbreviate where appropriate** - use financial terminology
5. **Color-code financial data** - green for positive, red for negative
6. **Make tables sortable** - users expect this functionality
7. **Include timestamp** in header and status bars
8. **Show live status** - indicate when data is updating
9. **Use borders liberally** - clear separation of data
10. **Maintain contrast** - ensure readability on black background

## Anti-Patterns (Avoid)

❌ Lowercase text in UI elements  
❌ Rounded corners (use sharp rectangles)  
❌ Gradients or shadows  
❌ Centered text in data tables  
❌ Mixed font families  
❌ Excessive padding or whitespace  
❌ Icons without text labels  
❌ Soft or pastel colors  
❌ Modal overlays without borders  
❌ Unmarked loading states  

## File Structure Recommendation

```
/components
  /bloomberg
    - Header.tsx
    - TabNav.tsx
    - DataTable.tsx
    - ControlPanel.tsx
    - OrderEntry.tsx
    - StatusBar.tsx
/utils
  - formatters.ts
  - colors.ts
/types
  - trading.ts
```

---

**Version**: 1.0  
**Last Updated**: 2025-09-29  
**Target Platform**: React/Next.js with Tailwind CSS
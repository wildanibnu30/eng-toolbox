# Inventor Toolbox & Engineering Calculator

A high-performance, mobile-responsive web application for mechanical engineers. Built with Next.js, TypeScript, and Tailwind CSS.

## Features

### 🔧 Tolerance & Fits Calculator (ISO 286-1)
- Calculate upper and lower limits for standard tolerance classes
- Support for Hole Basis (H7, H8, H9) and Shaft Basis (g6, f7, d9, h6)
- Real-time calculation with visual tolerance range display
- Nominal size range: 0-500 mm

### ⚖️ Material Weight Calculator
- Calculate material weight from dimensions (Length × Width × Thickness) or volume
- Support for 10+ common engineering materials:
  - Steel (Carbon)
  - Stainless Steel 304/316
  - Aluminum 6061/7075
  - Brass, Copper, Bronze
  - Titanium, Cast Iron
- Automatic unit conversion (kg, g, lbs)

### 🔄 Unit Converter
- Bi-directional unit conversion for:
  - **Length**: mm, m, inch, ft
  - **Force**: N, kgf, lbf
  - **Pressure**: Bar, Psi, MPa, Pa
  - **Torque**: Nm, kgf-m, lbf-ft
- Real-time updates across all units
- Copy results to clipboard

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Deployment**: Static export (Vercel-ready)

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
```

This creates an `out` folder with static files ready for deployment.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository in Vercel
3. Vercel will automatically detect Next.js and deploy

The project is configured for static export, making it compatible with any static hosting service.

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout with SEO meta tags
│   ├── page.tsx             # Main page with navigation
│   └── globals.css          # Global styles with dark mode
├── components/
│   ├── ToleranceCalculator.tsx
│   ├── WeightCalculator.tsx
│   └── UnitConverter.tsx
├── data/
│   ├── iso286-tolerance.json  # ISO 286-1 tolerance data
│   └── materials.json         # Material density data
└── package.json
```

## Features in Detail

### Dark Mode UI
- Professional engineering aesthetic
- Slate/Gray/Blue color palette
- Mobile-first responsive design
- Optimized for workshop use

### Real-time Calculations
- All calculations update instantly as you type
- No page refresh required
- 100% client-side processing

### Copy to Clipboard
- One-click copy for all calculation results
- Easy sharing of values

### Search Functionality
- Quick search bar to find tools
- Filters navigation tabs

## License

MIT License - feel free to use this project for your engineering needs.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.



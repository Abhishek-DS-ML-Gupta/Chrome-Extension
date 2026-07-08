# My First Chrome Extension

A lightweight Chrome Extension that analyzes website navigation structures and generates insights using the Groq API. 

## Repository

[https://github.com/Abhishek-DS-ML-Gupta/Chrome-Extension.git](https://github.com/Abhishek-DS-ML-Gupta/Chrome-Extension.git)

## Features

✨ **Website Scanning**
- Automatic extraction of navigation links, internal links, and external links
- Meta information collection (title, description, headings)
- Duplicate link filtering

📊 **Visual Flowchart**
- Interactive visualization of website structure using React Flow
- Zoom, pan, and minimap controls
- Automatic node layout

🤖 **AI Analysis with Groq**
- Integration with Groq's llama-3.3-70b-versatile model
- Comprehensive website analysis

⚙️ **Settings & Configuration**
- Secure Groq API key storage
- Model selection
- Dark mode toggle

## Tech Stack

- **React 18** - UI Framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **React Flow** - Flowchart visualization
- **Groq API** - AI Analysis

## Installation & Setup

1. **Clone the repository**

```bash
git clone https://github.com/Abhishek-DS-ML-Gupta/Chrome-Extension.git
cd Chrome-Extension
```

2. **Install dependencies**

```bash
npm install
```

3. **Build the extension**

```bash
npm run build
```

4. **Load the extension in Chrome**

- Open `chrome://extensions/`
- Enable **Developer mode** (toggle in top-right)
- Click **Load unpacked**
- Select the `dist` folder from this project

5. **Configure your Groq API Key**

- Click the extension icon
- Click the Settings button (gear icon)
- Enter your Groq API key from https://console.groq.com

## Development

Run the development server (auto-reloads):

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Privacy & Security

- API keys are stored locally in Chrome storage and never shared
- Open source - feel free to audit the code!

import './globals.css';

export const metadata = {
  title: 'א.עטר קוסמטיקה | מערכת ניהול לקוחות',
  description: 'מערכת ניהול לקוחות, מוצרים ודוגמאות — א.עטר קוסמטיקה',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="he" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;600;700;800&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {/* #root keeps the existing CSS contract (html,body,#root{height:100%}) */}
        <div id="root">{children}</div>
      </body>
    </html>
  );
}

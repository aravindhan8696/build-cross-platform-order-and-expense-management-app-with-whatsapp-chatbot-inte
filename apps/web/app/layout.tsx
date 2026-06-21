export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <h1>Admin Portal</h1>
        {children}
      </body>
    </html>
  );
}

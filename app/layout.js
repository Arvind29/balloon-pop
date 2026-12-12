import "./globals.css";

export const metadata = {
  title: "Balloon Pop — Pop More. Score Higher.",
  description: "A colorful balloon-popping arcade game. Beat the clock, build combos, and become the champion."
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}

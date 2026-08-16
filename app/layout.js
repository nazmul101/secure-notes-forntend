import { Inter } from 'next/font/google';
import Nav from '../components/Nav';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata = {
  title: 'Secure Notes',
  description: 'Secure note-taking app (interview demo)',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-full flex-col bg-slate-50 font-sans text-slate-900">
        <Nav />
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      </body>
    </html>
  );
}

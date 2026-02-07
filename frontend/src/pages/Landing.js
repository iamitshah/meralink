import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

export default function Landing() {
  const [username, setUsername] = useState('');
  const [checking, setChecking] = useState(false);
  const navigate = useNavigate();

  const handleClaimUsername = async () => {
    if (!username || username.length < 3) {
      toast.error('Username must be at least 3 characters');
      return;
    }

    setChecking(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/username/check`, { username });
      if (response.data.available) {
        navigate('/signup', { state: { username } });
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error('Failed to check username');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-cyan-500 rounded-full flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold">MeraLink</h1>
          </div>
          <div className="flex gap-4 items-center">
            <button onClick={() => navigate('/login')} className="text-gray-700 hover:text-gray-900 font-medium">
              Log Out
            </button>
            <button
              onClick={() => navigate('/signup')}
              className="bg-gray-900 text-white px-6 py-2.5 rounded-full font-medium hover:bg-gray-800 transition-colors"
            >
              Admin
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-sky-300 -z-10"></div>
        
        <div className="max-w-7xl mx-auto px-6 py-16 grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            {/* User Avatars & Rating */}
            <div className="flex items-center gap-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 border-2 border-white"></div>
                ))}
              </div>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
                <span className="text-sm font-medium ml-2">loved by 10,000+ users</span>
              </div>
            </div>

            {/* Main Heading */}
            <h2 className="text-5xl lg:text-6xl font-bold leading-tight">
              Centralize your{' '}
              <span className="relative inline-block">
                online presence
                <span className="absolute bottom-2 left-0 w-full h-4 bg-sky-200 -z-10"></span>
              </span>
            </h2>

            <p className="text-xl text-gray-700 leading-relaxed">
              Gather your socials, music, videos, and more on a beautiful link-in-bio page. Claim your name today!
            </p>

            {/* Username Claim */}
            <div className="relative inline-flex items-center w-full max-w-md border-4 border-black rounded-full overflow-hidden bg-white shadow-lg">
              <div className="flex items-center px-5 py-4 flex-1">
                <Sparkles className="w-5 h-5 text-cyan-500 mr-3" />
                <span className="text-gray-500 mr-2">meralink.com/</span>
                <input
                  type="text"
                  placeholder="name"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  onKeyDown={(e) => e.key === 'Enter' && handleClaimUsername()}
                  className="flex-1 outline-none bg-transparent font-medium"
                  data-testid="username-input"
                />
              </div>
              <button
                onClick={handleClaimUsername}
                disabled={checking}
                className="bg-gray-900 text-white px-8 py-4 font-bold hover:bg-gray-800 transition-colors"
                data-testid="claim-username-btn"
              >
                {checking ? 'Checking...' : 'Claim'}
              </button>
            </div>
          </motion.div>

          {/* Right - Phone Mockup */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            {/* Speech Bubbles */}
            <div className="absolute -left-24 top-20 bg-white border-4 border-black rounded-2xl px-4 py-2 font-medium shadow-lg">
              Your bio
            </div>
            <div className="absolute -right-16 top-32 bg-white border-4 border-black rounded-2xl px-4 py-2 font-medium shadow-lg">
              Your pages
            </div>
            <div className="absolute -right-20 top-80 bg-white border-4 border-black rounded-2xl px-4 py-2 font-medium shadow-lg">
              Your posts
            </div>
            <div className="absolute -left-20 bottom-32 bg-white border-4 border-black rounded-2xl px-4 py-2 font-medium shadow-lg">
              Your links
            </div>

            {/* Phone Frame */}
            <div className="relative mx-auto w-80 h-[600px] bg-white border-[16px] border-black rounded-[3rem] shadow-2xl overflow-hidden">
              <div className="w-full h-full bg-white p-6 space-y-4 overflow-auto">
                {/* Profile */}
                <div className="text-center space-y-3">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full mx-auto border-4 border-purple-600"></div>
                  <h3 className="text-xl font-bold">Gabby Rae</h3>
                  <p className="text-sm text-gray-600">Content creator. Digital nomad.</p>
                  <p className="text-sm font-medium">Let's grow together!</p>
                  <div className="flex justify-center gap-3 text-gray-700">
                    <span>in</span> <span>@</span> <span>𝕏</span> <span>◉</span>
                  </div>
                </div>

                {/* Blocks */}
                <div className="space-y-3">
                  <div className="bg-purple-300 border-4 border-black rounded-2xl p-4 text-center font-bold shadow-lg">
                    Email
                  </div>
                  <div className="bg-sky-300 border-4 border-black rounded-2xl p-4 text-center font-bold shadow-lg relative">
                    Folder
                    <span className="absolute right-4 top-1/2 -translate-y-1/2">∨</span>
                  </div>
                  <div className="bg-green-300 border-4 border-black rounded-2xl p-4 text-center font-bold shadow-lg">
                    Link
                  </div>
                  <div className="bg-pink-300 border-4 border-black rounded-2xl p-4 text-center font-bold shadow-lg">
                    Media
                  </div>
                  <div className="bg-yellow-200 border-4 border-black rounded-2xl p-4 text-center font-bold shadow-lg">
                    Mailing List
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute -top-8 -left-8 w-16 h-16 bg-purple-400 rounded-full border-4 border-black flex items-center justify-center text-2xl shadow-lg">
              @
            </div>
            <div className="absolute top-96 -right-8 w-12 h-12 bg-yellow-300 rounded-full border-4 border-black shadow-lg"></div>
            <div className="absolute bottom-20 -right-12 w-16 h-16 bg-pink-400 rounded-full border-4 border-black flex items-center justify-center text-2xl shadow-lg">
              🔒
            </div>
          </motion.div>
        </div>

        {/* Scrolling Banner */}
        <div className="bg-yellow-200 border-y-4 border-black py-4 overflow-hidden">
          <motion.div
            className="flex gap-8 whitespace-nowrap"
            animate={{ x: [0, -1000] }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
          >
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center gap-8 text-xl font-bold">
                <span>⚡ CUSTOMIZABLE</span>
                <span>📱 GO LIVE IN MINUTES</span>
                <span>🎨 POWERFUL BLOCK BUILDER</span>
                <span>✨ FULLY CUSTOMIZABLE</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why Choose Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h2 className="text-5xl font-bold">
              Why choose{' '}
              <span className="relative inline-block">
                MeraLink?
                <span className="absolute bottom-2 left-0 w-full h-4 bg-sky-200 -z-10"></span>
              </span>
            </h2>
            <p className="text-xl text-gray-700 leading-relaxed">
              With our robust customization options and powerful block types, your profile will stand out from the noise. We're also more affordable than the competition, and a great choice for teams.
            </p>
            <button className="bg-gray-900 text-white px-8 py-4 rounded-full font-bold hover:bg-gray-800 transition-colors">
              Get Started
            </button>
          </motion.div>

          {/* Right - Feature Grid */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-4"
          >
            {[
              { bg: 'bg-sky-300', title: 'More customizable', desc: 'More options to design your page, and have it match your brand', icon: '⚙️' },
              { bg: 'bg-yellow-200', title: 'More powerful', desc: 'Greater variety of block layouts and more options for organization', icon: '📦' },
              { bg: 'bg-yellow-100', title: 'More affordable', desc: '$4/month', icon: '💰' },
              { bg: 'bg-pink-300', title: 'Great for teams', desc: 'You and your team', icon: '👥' }
            ].map((feature, i) => (
              <div key={i} className={`${feature.bg} border-4 border-black rounded-2xl p-6 text-center space-y-3 shadow-lg`}>
                <div className="text-4xl">{feature.icon}</div>
                <h3 className="text-xl font-bold">{feature.title}</h3>
                <p className="text-sm">{feature.desc}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Auto-publish Feature */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left - Phone Mockup */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="relative bg-purple-300 rounded-3xl p-12"
            >
              <div className="absolute top-12 left-12">
                <Sparkles className="w-8 h-8" />
              </div>
              <div className="absolute bottom-12 right-12">
                <Sparkles className="w-6 h-6" />
              </div>

              {/* Speech Bubbles */}
              <div className="absolute -top-4 left-32 bg-white border-4 border-black rounded-2xl px-4 py-2 font-medium shadow-lg">
                It's easy!
              </div>
              <div className="absolute -left-8 top-80 bg-white border-4 border-black rounded-2xl px-4 py-2 font-medium shadow-lg">
                Your post
              </div>

              <div className="relative mx-auto w-72 h-[550px] bg-white border-[14px] border-black rounded-[2.5rem] shadow-2xl overflow-hidden">
                <div className="w-full h-full p-5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xl">↗</span>
                    <span className="text-xl">☰</span>
                  </div>
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full mx-auto border-4 border-yellow-600"></div>
                    <h3 className="text-lg font-bold">Kaydee Watson</h3>
                    <p className="text-xs text-gray-600">Pop culture fanatic and amateur photographer</p>
                    <div className="flex justify-center gap-2 text-sm">
                      <span>in</span> <span>@</span> <span>𝕏</span> <span>◉</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <img src="https://images.unsplash.com/photo-1519408474975-7f3e5d43e113?w=400&h=300&fit=crop" alt="Nature" className="w-full h-40 object-cover rounded-xl border-4 border-black" />
                    <p className="text-xs text-center font-medium">Check out my nature photos</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <h2 className="text-5xl font-bold">
                Auto-publish from{' '}
                <span className="relative inline-block">
                  Instagram
                  <span className="absolute bottom-2 left-0 w-full h-4 bg-purple-300 -z-10"></span>
                </span>
              </h2>
              <p className="text-xl text-gray-700 leading-relaxed">
                Automatically add links from the captions of new Instagram posts. Never again worry about your followers having to manually type a link in their browser.
              </p>
              <button className="bg-gray-900 text-white px-8 py-4 rounded-full font-bold hover:bg-gray-800 transition-colors">
                More features
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-sky-300">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-8">
          <h2 className="text-5xl font-bold">Get organized with pages</h2>
          <p className="text-xl text-gray-800">
            Use our pages feature to organize all your content, and turn your profile into a mini yet mighty website.
          </p>
          <div className="relative inline-flex items-center w-full max-w-md border-4 border-black rounded-full overflow-hidden bg-white shadow-lg mx-auto">
            <div className="flex items-center px-5 py-4 flex-1">
              <Sparkles className="w-5 h-5 text-cyan-500 mr-3" />
              <span className="text-gray-500 mr-2">meralink.com/</span>
              <input
                type="text"
                placeholder="yourname"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                onKeyDown={(e) => e.key === 'Enter' && handleClaimUsername()}
                className="flex-1 outline-none bg-transparent font-medium"
              />
            </div>
            <button
              onClick={handleClaimUsername}
              disabled={checking}
              className="bg-gray-900 text-white px-8 py-4 font-bold hover:bg-gray-800 transition-colors"
            >
              Claim
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t-4 border-black py-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-gray-700 font-medium">© 2024 MeraLink. Your canvas for the internet.</p>
        </div>
      </footer>
    </div>
  );
}

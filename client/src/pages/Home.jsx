import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-green-50 to-green-100 py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-5xl font-bold text-green-700 mb-4">
            Share More. Waste Less.
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Borrow tools, books, electronics, and more from your neighbors.
            Build community while reducing unnecessary purchases.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            {user ? (
              <>
                <Link to="/items" className="btn-primary text-base px-6 py-3">
                  Browse Items
                </Link>
                <Link to="/add-item" className="btn-secondary text-base px-6 py-3">
                  Share an Item
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn-primary text-base px-6 py-3">
                  Get Started
                </Link>
                <Link to="/login" className="btn-secondary text-base px-6 py-3">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: '📋',
                title: 'List Your Items',
                desc: 'Share items you own but rarely use — tools, books, electronics, and more.',
              },
              {
                icon: '🔍',
                title: 'Browse & Request',
                desc: 'Find what you need nearby. Send a borrow request with a message.',
              },
              {
                icon: '🤝',
                title: 'Lend & Return',
                desc: 'Accept or reject requests and track the return when done.',
              },
            ].map((f) => (
              <div key={f.title} className="card text-center">
                <div className="text-5xl mb-4">{f.icon}</div>
                <h3 className="text-xl font-semibold mb-2 text-gray-800">{f.title}</h3>
                <p className="text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-10">
            What You Can Share
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: '🔧', label: 'Tools' },
              { icon: '📚', label: 'Books' },
              { icon: '💻', label: 'Electronics' },
              { icon: '🍳', label: 'Kitchen' },
              { icon: '⚽', label: 'Sports' },
              { icon: '👕', label: 'Clothing' },
              { icon: '📦', label: 'Other' },
            ].map((c) => (
              <Link
                key={c.label}
                to={user ? `/items?category=${c.label}` : '/login'}
                className="card text-center hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="text-3xl mb-2">{c.icon}</div>
                <p className="font-medium text-gray-700">{c.label}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

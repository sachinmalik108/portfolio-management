import type { FC } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

interface BlogPost {
  id: number;
  date: string;
  title: string;
  snippet: string;
  isLocked: boolean;
}

interface IntroCard {
  title: string;
  description: string;
  link: string;
}

const introCards: IntroCard[] = [
  {
    title: "Get started",
    description:
      "Read our getting started guide to get the most out of your Capitalmind subscription.",
    link: "#",
  },
  {
    title: "Community",
    description:
      "Join the conversation on our exclusive community on Slack for Capitalmind Premium subscribers.",
    link: "#",
  },
  {
    title: "Visit website",
    description: "Keep up with our latest content on our website.",
    link: "#",
  },
];

const blogPosts: BlogPost[] = [
  {
    id: 1,
    date: "Apr 18, 2024",
    title: "CM Fixed Income: Exiting Banking & PSU to Add a New Gilt Fund",
    snippet:
      "We are increasing the duration of our Fixed Income portfolio to reflect the current macro conditions...",
    isLocked: false,
  },
  {
    id: 2,
    date: "Apr 05, 2024",
    title: "Craftsman Automation: Poised for Growth Amid Temporary Headwinds",
    snippet:
      "Unlock this post by trail. Craftsman Automation excels in making precise parts for cars and machines...",
    isLocked: true,
  },
  {
    id: 3,
    date: "Apr 03, 2024",
    title: "The Focused Way of Investing: Our Four-Quadrant Strategy and FY24 Review",
    snippet:
      "FY24 brought us a 42% gain in our Capitalmind Focused portfolio, gently outperforming the Nifty's 29%...",
    isLocked: false,
  },
  {
    id: 4,
    date: "Mar 27, 2024",
    title: "A Small CAD for India, Yet Again",
    snippet:
      "India's Current Account Deficit is a mere 10 bn in the quarter (Dec 2023), less than a decade back...",
    isLocked: false,
  },
];

const Home: FC = () => {
  return (
    <div className="container py-4">
      <h1 className="mb-4 fw-bold">Home</h1>

      {/* Intro Cards Side by Side */}
      <div className="d-flex flex-wrap gap-3 mb-5">
        {introCards.map((card, index) => (
          <div key={index} className="card flex-fill" style={{ minWidth: "250px" }}>
            <div className="card-body">
              <h5 className="card-title fw-semibold">{card.title}</h5>
              <p className="card-text text-muted small">{card.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Latest Posts in Two Sections */}
      <h2 className="fw-bold mb-4">Latest Posts</h2>
      <div className="row g-4">
        {blogPosts.map((post) => (
          <div key={post.id} className="col-md-6">
            <div className="card h-100 shadow-sm">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <small className="text-muted">{post.date}</small>
                  {post.isLocked && (
                    <span className="badge bg-warning text-dark">Trail Required</span>
                  )}
                </div>
                <h5 className="card-title fw-semibold">{post.title}</h5>
                <p className="card-text text-muted small">{post.snippet}</p>
                <button className="btn btn-link p-0 text-decoration-none text-primary fw-semibold">
                  Read full post →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;

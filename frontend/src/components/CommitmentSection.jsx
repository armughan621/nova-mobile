import Icon from './Icon.jsx'

const commitments = [
  {
    icon: 'box',
    title: 'Clear product details',
    text: 'Product descriptions, prices, and stock status are shown before you add anything to your bag.',
  },
  {
    icon: 'shield',
    title: 'Cash on delivery',
    text: 'Choose cash on delivery at checkout and pay when your order arrives.',
  },
  {
    icon: 'truck',
    title: 'Order updates',
    text: 'Check the latest status of your order any time from your account.',
  },
  {
    icon: 'support',
    title: 'A real person to help',
    text: 'Questions about a product? Get in touch with the Nova Mobile team.',
  },
]

function CommitmentSection() {
  return (
    <section className="commitment-section">
      <div className="commitment-intro">
        <span className="eyebrow">OUR COMMITMENT</span>
        <h2>Why shop with us</h2>
        <p>Everyday accessories should be easy to choose and easy to order. We keep the details clear, from product stock to checkout.</p>
      </div>
      <div className="commitment-grid">
        {commitments.map((item) => (
          <article className="commitment-card" key={item.title}>
            <span className="commitment-icon"><Icon name={item.icon} size={22} /></span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default CommitmentSection

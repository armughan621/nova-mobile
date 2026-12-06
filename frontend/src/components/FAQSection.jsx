import { useState } from 'react'
import Icon from './Icon.jsx'

const topics = ['All questions', 'Shipping & delivery', 'Orders & payment', 'Products & stock']

const questions = [
  {
    topic: 'Shipping & delivery',
    question: 'Which cities can I select for delivery?',
    answer: 'Checkout supports the cities listed in your delivery form. Choose your city and enter a complete street address before placing your order.',
  },
  {
    topic: 'Orders & payment',
    question: 'Is cash on delivery available?',
    answer: 'Yes. Cash on delivery is the payment method currently supported. The checkout summary shows the PKR 200 delivery fee and total before you place the order.',
  },
  {
    topic: 'Orders & payment',
    question: 'Where can I see my order status?',
    answer: 'Sign in and open Your orders to see the latest status for each order. The order history is linked to your account.',
  },
  {
    topic: 'Orders & payment',
    question: 'Can I cancel an order?',
    answer: 'Eligible orders can be cancelled from Your orders while they are pending or confirmed. Orders that have moved further through fulfilment may no longer be cancellable.',
  },
  {
    topic: 'Products & stock',
    question: 'Why can’t I add a product to my bag?',
    answer: 'The store only allows available products and quantities within current stock. If an item sells out, it can no longer be added to your order.',
  },
  {
    topic: 'Products & stock',
    question: 'How do I find the right accessory?',
    answer: 'Browse by category or search by product name or brand. Product pages include the description, price, stock status, and category where available.',
  },
]

function FAQSection() {
  const [topic, setTopic] = useState('All questions')
  const [openQuestion, setOpenQuestion] = useState(0)
  const visibleQuestions = topic === 'All questions'
    ? questions
    : questions.filter((item) => item.topic === topic)

  return (
    <section className="faq-section" id="faqs">
      <div className="faq-intro">
        <span className="eyebrow">ANSWERS & CLARITY</span>
        <h2>Frequently asked questions</h2>
        <p>Helpful details about products, orders, and checkout.</p>
        <div className="faq-topics" role="group" aria-label="Filter questions">
          {topics.map((item) => (
            <button type="button" className={topic === item ? 'is-selected' : ''} key={item} onClick={() => { setTopic(item); setOpenQuestion(0) }}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="faq-list">
        {visibleQuestions.map((item, index) => {
          const isOpen = openQuestion === index
          return (
            <article className={`faq-item ${isOpen ? 'is-open' : ''}`} key={item.question}>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpenQuestion(isOpen ? -1 : index)}>
                <span><small>{item.topic}</small>{item.question}</span>
                <Icon name={isOpen ? 'minus' : 'plus'} size={18} />
              </button>
              {isOpen && <p>{item.answer}</p>}
            </article>
          )
        })}
        <div className="faq-contact">
          <div><strong>Still have a question?</strong><p>We’re happy to help you choose the right everyday essential.</p></div>
          <a className="button button-dark" href="mailto:support@novamobile.pk">Contact Nova Mobile <Icon name="arrow" size={16} /></a>
        </div>
      </div>
    </section>
  )
}

export default FAQSection

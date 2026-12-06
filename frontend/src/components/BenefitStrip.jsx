import Icon from './Icon.jsx'

const benefits = [
  { icon: 'box', title: 'Quality you can trust', text: 'Carefully selected essentials' },
  { icon: 'shield', title: 'Secure shopping', text: 'Cash on delivery across Pakistan' },
  { icon: 'truck', title: 'Nationwide delivery', text: 'Available across Pakistan' },
  { icon: 'support', title: 'Here to help', text: 'Friendly customer support' },
]

function BenefitStrip() {
  return (
    <section className="benefit-strip" aria-label="Shopping benefits">
      {benefits.map((benefit) => (
        <div className="benefit-item" key={benefit.title}>
          <span className="benefit-icon"><Icon name={benefit.icon} size={22} /></span>
          <span>
            <strong>{benefit.title}</strong>
            <small>{benefit.text}</small>
          </span>
        </div>
      ))}
    </section>
  )
}

export default BenefitStrip

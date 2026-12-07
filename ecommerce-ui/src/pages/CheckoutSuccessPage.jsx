import { Link, useParams } from 'react-router-dom';

export default function CheckoutSuccessPage() {
  const { orderId } = useParams();

  return (
    <section className="checkout-success-page">
      <div className="thank-you-card">
        <span className="thank-you-icon" aria-hidden="true">✓</span>
        <span className="section-kicker">Pesanan berhasil</span>
        <h1>Terima kasih telah checkout!</h1>
        <p>Pesananmu sudah kami terima dan sedang menunggu pembayaran.</p>
        <p className="thank-you-order">Nomor pesanan: <strong>#{orderId}</strong></p>
        <Link to="/" className="button button-red">Lanjut belanja</Link>
      </div>
    </section>
  );
}

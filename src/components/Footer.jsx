import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaWhatsapp } from 'react-icons/fa';
import { HiOutlineClock, HiOutlineLocationMarker, HiOutlineMail, HiOutlinePhone } from 'react-icons/hi';
import { site } from '../config/site';
import { clientTypes } from '../data/bookingFlow';
import { getService, services } from '../data/services';
import { navLinks } from './Header';
import Logo from './Logo';
import SilkWaves from './decor/SilkWaves';
import LotusWatermark from './decor/LotusWatermark';

export default function Footer() {
  const { phone, email, address, hours } = site.contact;
  const contactItems = [
    address && { icon: HiOutlineLocationMarker, text: address },
    phone && { icon: HiOutlinePhone, text: phone, href: `tel:${phone.replace(/\s+/g, '')}` },
    email && { icon: HiOutlineMail, text: email, href: `mailto:${email}` },
    hours && { icon: HiOutlineClock, text: hours },
  ].filter(Boolean);

  const socials = [
    site.social.instagram && { icon: FaInstagram, href: site.social.instagram, label: 'Instagram' },
    site.social.facebook && { icon: FaFacebookF, href: site.social.facebook, label: 'Facebook' },
    site.social.whatsapp && { icon: FaWhatsapp, href: site.social.whatsapp, label: 'WhatsApp' },
  ].filter(Boolean);

  return (
    <footer id="contact" className="relative isolate overflow-hidden bg-ink text-cream/90">
      {/* Gold silk waves and lotus, same motifs as the rest of the site. */}
      <SilkWaves tone="dark" corner="top-right" className="pointer-events-none absolute top-0 right-0 -z-10 h-[24rem] w-[24rem] blur-[0.5px] sm:h-[30rem] sm:w-[30rem]" />
      <LotusWatermark tone="dark" className="pointer-events-none absolute -bottom-20 -left-40 -z-10 w-[20rem] rotate-[18deg] opacity-[0.12] blur-[0.5px] sm:-left-32 sm:w-[26rem] sm:opacity-[0.14]" />
      {/* Phones & tablets: brand, Explore and contact take full rows; the women's and men's services sit side by side. */}
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 sm:px-8 sm:py-16 lg:grid-cols-[1.25fr_0.7fr_1.1fr_1.25fr_1.25fr] lg:gap-8 xl:gap-12 frame:py-9">
        <div className="col-span-2 lg:col-span-1">
          <Logo className="w-44" />
          <p className="mt-5 max-w-xs text-body-sm">
            A unisex salon for women and men – bridal & groom, hair & beard, nails and skin, tailored to you.
          </p>
          {socials.length > 0 && (
            <ul className="mt-6 flex gap-3">
              {socials.map(({ icon: Icon, href, label }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 text-gold transition-colors hover:bg-gold hover:text-ink"
                  >
                    <Icon />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="col-span-2 lg:col-span-1">
          <h3 className="text-h4 text-gold">Explore</h3>
          <ul className="mt-3 grid grid-cols-2 gap-x-6 text-body-sm lg:grid-cols-1">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="inline-flex min-h-10 items-center hover:text-gold frame:min-h-9">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {clientTypes.map((client) => (
          <div key={client.id}>
            <h3 className="text-h4 text-gold">{client.label}’s Services</h3>
            <ul className="mt-3 text-body-sm">
              {services.map(({ id }) => (
                <li key={id}>
                  <Link
                    to={`/book?for=${client.id}&service=${id}`}
                    className="inline-flex min-h-10 items-center py-1.5 leading-snug hover:text-gold frame:min-h-9 frame:py-0"
                  >
                    {getService(id, client.id).name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="col-span-2 lg:col-span-1">
          <h3 className="text-h4 text-gold">Get in Touch</h3>
          {contactItems.length > 0 && (
            <ul className="mt-5 space-y-3 text-body-sm">
              {contactItems.map(({ icon: Icon, text, href }) => (
                <li key={text} className="flex min-h-10 items-start gap-3 py-1">
                  <Icon className="mt-0.5 shrink-0 text-lg text-gold" aria-hidden="true" />
                  {href ? (
                    <a href={href} className="break-words hover:text-gold">
                      {text}
                    </a>
                  ) : (
                    <span>{text}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-5 max-w-xs text-body-sm">
            Tell us what you need and our team will contact you to confirm your appointment.
          </p>
          <Link
            to="/book"
            className="mt-5 inline-flex min-h-11 items-center rounded-full bg-gold px-6 whitespace-nowrap lg:max-xl:px-4 text-label text-ink transition-colors hover:bg-cream"
          >
            Book an Appointment
          </Link>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <p className="mx-auto max-w-7xl px-4 py-6 text-center text-caption frame:py-4 text-cream/80 sm:px-8">
          © {new Date().getFullYear()} {site.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

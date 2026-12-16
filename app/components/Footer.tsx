import { content } from '~/content/site'

import { Crn } from './Crn'
import { LogoLink } from './Logo'
import { WhatsappButton } from './WhatsappButton'

interface FooterProps {
  year: number
}

function InstagramIcon(): React.ReactElement {
  return (
    <svg
      className="art"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </svg>
  )
}

/** The small print: her registration, then who built the site and with what help. */
function Legal({ year }: FooterProps): React.ReactElement {
  const { name, role, footer } = content
  return (
    <div className="footer__legal">
      <p>
        © {year} {name} • {role} <Crn />. {footer.rights}
      </p>
      <p>
        {footer.developer.credit}{' '}
        <a
          href={footer.developer.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={footer.developer.label}
        >
          {footer.developer.name}
        </a>{' '}
        {footer.developer.aiNotice}
      </p>
    </div>
  )
}

export function Footer({ year }: FooterProps): React.ReactElement {
  const { instagram, footer } = content
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <LogoLink variant="light" />
          <p className="footer__role">
            <Crn />
          </p>
        </div>
        <div className="footer__contact">
          <p>{footer.service}</p>
          {/* Safari drops list semantics from a list drawn without markers unless stated. */}
          {/* oxlint-disable-next-line jsx-a11y/no-redundant-roles */}
          <ul className="footer__links" role="list">
            <li>
              <WhatsappButton section="footer" className="footer__link">
                {footer.whatsapp}
              </WhatsappButton>
            </li>
            <li>
              <a
                className="footer__link"
                href={instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={instagram.label}
              >
                <InstagramIcon />
                <span>{instagram.handle}</span>
              </a>
            </li>
          </ul>
        </div>
        <Legal year={year} />
      </div>
    </footer>
  )
}

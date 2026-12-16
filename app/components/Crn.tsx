import { content } from '~/content/site'

/** Her registration number, which never breaks across two lines. */
export function Crn(): React.ReactElement {
  return <span className="crn">{content.crn}</span>
}

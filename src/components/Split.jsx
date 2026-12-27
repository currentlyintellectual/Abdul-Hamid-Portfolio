import { Fragment } from 'react'

// Splits text into masked words so GSAP can slide them up. Wrap a word in *asterisks* for the serif italic accent.
export default function Split({ text, className = '', as: Tag = 'span' }) {
  const lines = String(text).split('\n')
  return (
    <Tag className={`split ${className}`}>
      {lines.map((line, li) => (
        <Fragment key={li}>
          {li > 0 && <br />}
          {line.split(' ').map((token, i) => {
            const em = token.startsWith('*') && token.endsWith('*') && token.length > 2
            const word = em ? token.slice(1, -1) : token
            return (
              <Fragment key={i}>
                <span className="w">
                  <span className={`wi${em ? ' em' : ''}`}>{word}</span>
                </span>{' '}
              </Fragment>
            )
          })}
        </Fragment>
      ))}
    </Tag>
  )
}

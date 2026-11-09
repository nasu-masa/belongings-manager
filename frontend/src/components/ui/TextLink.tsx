import type { ComponentProps } from 'react';
import { Link } from 'react-router';

type TextLinkProps = Omit<ComponentProps<typeof Link>, 'className'>;

function TextLink(props: TextLinkProps) {
  return (
    <Link
      className="text-emerald-700 hover:text-emerald-800 hover:underline"
      {...props}
    />
  );
}

export default TextLink;

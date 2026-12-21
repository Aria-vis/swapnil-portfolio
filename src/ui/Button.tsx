import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { Link, type LinkProps } from 'react-router';
import { Icon, type IconName } from './Icon';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'ghost';

interface SharedButtonProps {
  readonly variant?: ButtonVariant;
  readonly iconLeft?: IconName;
  readonly iconRight?: IconName;
  readonly iconOnly?: boolean;
  readonly onParchment?: boolean;
  readonly className?: string;
  readonly children?: ReactNode;
}

function buildClassName({
  variant = 'primary',
  iconOnly = false,
  onParchment = false,
  className,
}: SharedButtonProps): string {
  return [
    styles.button,
    styles[variant],
    iconOnly ? styles.iconOnly : '',
    onParchment ? styles.onParchment : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
}

export type ButtonProps = SharedButtonProps &
  ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({
  variant = 'primary',
  iconLeft,
  iconRight,
  iconOnly,
  onParchment,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buildClassName({ variant, iconOnly, onParchment, className })}
      {...rest}
    >
      {iconLeft && <Icon name={iconLeft} size={18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={18} />}
    </button>
  );
}

export type ButtonLinkProps = SharedButtonProps &
  (
    | ({ readonly external?: false } & LinkProps)
    | ({
        readonly external: true;
        readonly href: string;
      } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>)
  );

export function ButtonLink(props: ButtonLinkProps) {
  const {
    variant = 'primary',
    iconLeft,
    iconRight,
    iconOnly,
    onParchment,
    className,
    children,
  } = props;

  const cls = buildClassName({ variant, iconOnly, onParchment, className });

  if (props.external) {
    const {
      external: _ext,
      variant: _v,
      iconLeft: _il,
      iconRight: _ir,
      iconOnly: _io,
      onParchment: _op,
      className: _cn,
      href,
      children: _ch,
      ...anchorRest
    } = props;
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cls}
        {...anchorRest}
      >
        {iconLeft && <Icon name={iconLeft} size={18} />}
        {children}
        {iconRight ? (
          <Icon name={iconRight} size={18} />
        ) : !iconOnly ? (
          <Icon name="external-link" size={16} />
        ) : null}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }

  const {
    external: _ext,
    variant: _v,
    iconLeft: _il,
    iconRight: _ir,
    iconOnly: _io,
    onParchment: _op,
    className: _cn,
    children: _ch,
    ...linkRest
  } = props;

  return (
    <Link className={cls} {...linkRest}>
      {iconLeft && <Icon name={iconLeft} size={18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={18} />}
    </Link>
  );
}

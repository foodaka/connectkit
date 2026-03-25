import styled from './../../../styles/styled';
import { motion } from 'framer-motion';

export const Container = styled(motion.div)`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const InputContainer = styled.div`
  position: relative;
  width: 100%;
`;

export const AddressInput = styled.input<{ $hasError?: boolean }>`
  display: block;
  width: 100%;
  padding: 12px 16px;
  font-size: 16px;
  line-height: 20px;
  font-family: inherit;
  font-weight: 400;
  border-radius: var(--ck-primary-button-border-radius, 16px);
  color: var(--ck-body-color);
  background: var(--ck-body-background-secondary);
  box-shadow: ${(props) =>
    props.$hasError
      ? '0 0 0 1px var(--ck-body-color-danger)'
      : 'var(--ck-primary-button-box-shadow, none)'};
  transition: box-shadow 200ms ease;
  outline: none;

  &::placeholder {
    color: var(--ck-body-color-muted);
  }

  &:focus {
    box-shadow: ${(props) =>
      props.$hasError
        ? '0 0 0 2px var(--ck-body-color-danger)'
        : '0 0 0 2px var(--ck-focus-color, var(--ck-body-color))'};
  }
`;

export const ErrorMessage = styled(motion.div)`
  font-size: 13px;
  line-height: 16px;
  font-weight: 400;
  color: var(--ck-body-color-danger, #ff4545);
  text-align: left;
  padding: 0 4px;
`;

export const ResolvedAddress = styled(motion.div)`
  font-size: 13px;
  line-height: 16px;
  font-weight: 400;
  color: var(--ck-body-color-muted);
  text-align: left;
  padding: 0 4px;
  word-break: break-all;
`;

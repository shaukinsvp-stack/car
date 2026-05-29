import jwt from 'jsonwebtoken';

const JWT_SECRET = (() => {
  const secret = process.env['JWT_SECRET'];
  if (!secret) {
    if (process.env['NODE_ENV'] === 'production') {
      throw new Error('JWT_SECRET environment variable is required in production');
    }
    return 'dev-secret-change-in-production-min32chars!!';
  }
  return secret;
})();
const JWT_EXPIRES_IN = process.env['JWT_EXPIRES_IN'] || '7d';

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}

export const signToken = (payload: JwtPayload): string =>
  jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);

export const verifyToken = (token: string): JwtPayload =>
  jwt.verify(token, JWT_SECRET) as JwtPayload;

export interface CustomerJwtPayload {
  customerId: string;
  email: string;
  kind: 'customer';
}

export const signCustomerToken = (payload: Omit<CustomerJwtPayload, 'kind'>): string =>
  jwt.sign({ ...payload, kind: 'customer' }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);

export const verifyCustomerToken = (token: string): CustomerJwtPayload => {
  const decoded = jwt.verify(token, JWT_SECRET) as CustomerJwtPayload;
  if (decoded.kind !== 'customer') throw new Error('Not a customer token');
  return decoded;
};

export type JwtUser = {
  sub: number;
  role: 'admin' | 'teacher' | 'student';
  name: string;
};

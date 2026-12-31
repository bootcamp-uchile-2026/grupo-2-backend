import 'dotenv/config';
import * as argon2 from 'argon2';
import { isEmail } from 'class-validator';
import dataSource from '../../typeorm.config';

class AdminProvisioningError extends Error {}

async function createAdmin(): Promise<void> {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? '';
  const password = process.env.ADMIN_PASSWORD ?? '';
  const firstName = process.env.ADMIN_FIRST_NAME?.trim() ?? '';
  const lastName = process.env.ADMIN_LAST_NAME?.trim() || null;

  if (email.length > 255 || !isEmail(email)) throw new AdminProvisioningError('ADMIN_EMAIL no es válido.');
  if (password.length < 12 || password.length > 128 || !password.trim()) {
    throw new AdminProvisioningError('ADMIN_PASSWORD debe tener entre 12 y 128 caracteres y no estar vacío.');
  }
  if (!firstName || firstName.length > 100 || (lastName !== null && lastName.length > 100)) {
    throw new AdminProvisioningError(
      'ADMIN_FIRST_NAME es obligatorio; nombre y apellido admiten hasta 100 caracteres.',
    );
  }
  if (process.env.ADMIN_PRIVACY_ACCEPTED !== 'true') {
    throw new AdminProvisioningError(
      'Debe constar la aceptación de la política de privacidad mediante ADMIN_PRIVACY_ACCEPTED=true.',
    );
  }

  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  await dataSource.initialize();

  try {
    await dataSource.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock($1)', [162140]);
      const existing = await manager.query<{ id: number }[]>('SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1', [
        email,
      ]);
      if (existing.length > 0)
        throw new AdminProvisioningError('El correo ya está registrado. No se modificó ningún usuario.');

      const created = await manager.query<{ id: number }[]>(
        `INSERT INTO users (email, password_hash, first_name, last_name, role, privacy_accepted_at, password_changed_at)
         VALUES ($1, $2, $3, $4, 'ADMIN', NOW(), NOW())
         ON CONFLICT (email) DO NOTHING RETURNING id`,
        [email, passwordHash, firstName, lastName],
      );
      if (created.length !== 1)
        throw new AdminProvisioningError('El correo ya está registrado. No se modificó ningún usuario.');
    });
    console.log('Administrador creado correctamente.');
  } finally {
    await dataSource.destroy();
  }
}

createAdmin().catch((error: unknown) => {
  console.error(
    error instanceof AdminProvisioningError
      ? error.message
      : 'No fue posible crear el administrador. Revise la conexión y las migraciones.',
  );
  process.exitCode = 1;
});

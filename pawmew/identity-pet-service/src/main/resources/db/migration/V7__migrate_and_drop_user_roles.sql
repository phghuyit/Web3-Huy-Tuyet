INSERT INTO role (name, description)
SELECT DISTINCT ur.role, NULL
FROM user_roles ur
ON CONFLICT (name) DO NOTHING;

INSERT INTO users_roles (user_id, roles_name)
SELECT ur.user_id, ur.role
FROM user_roles ur
ON CONFLICT (user_id, roles_name) DO NOTHING;

DROP TABLE IF EXISTS user_roles;

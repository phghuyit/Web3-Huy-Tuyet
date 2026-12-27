CREATE TABLE IF NOT EXISTS users_roles (
    user_id    VARCHAR(36)  NOT NULL,
    roles_name VARCHAR(255) NOT NULL,
    PRIMARY KEY (user_id, roles_name),
    CONSTRAINT fk_users_roles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_users_roles_role FOREIGN KEY (roles_name) REFERENCES role (name) ON DELETE CASCADE
);

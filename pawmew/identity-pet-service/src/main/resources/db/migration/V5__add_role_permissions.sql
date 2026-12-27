CREATE TABLE IF NOT EXISTS role_permissions (
    role_name        VARCHAR(255) NOT NULL,
    permissions_name VARCHAR(255) NOT NULL,
    PRIMARY KEY (role_name, permissions_name),
    CONSTRAINT fk_role_permissions_role FOREIGN KEY (role_name) REFERENCES role (name),
    CONSTRAINT fk_role_permissions_permission FOREIGN KEY (permissions_name) REFERENCES permission (name)
);

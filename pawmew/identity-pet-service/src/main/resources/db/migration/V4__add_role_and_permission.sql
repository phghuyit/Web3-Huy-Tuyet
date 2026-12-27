CREATE TABLE IF NOT EXISTS role (
    name        VARCHAR(255) PRIMARY KEY,
    description VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS permission (
    name        VARCHAR(255) PRIMARY KEY,
    description VARCHAR(255)
);

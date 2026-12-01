CREATE DATABASE IF NOT EXISTS tienda;
USE tienda;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL, 
  rol VARCHAR(20) NOT NULL DEFAULT 'usuario'
);

CREATE TABLE IF NOT EXISTS zapatos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(10) NOT NULL UNIQUE,   
  nombre VARCHAR(100) NOT NULL,
  marca VARCHAR(50) NOT NULL,
  categoria VARCHAR(50) NOT NULL,
  talla INT NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  cantidad INT NOT NULL DEFAULT 0,
  estado VARCHAR(20) NOT NULL DEFAULT 'Activo',
  nuevo JSON NULL,                      
  imagen MEDIUMTEXT NOT NULL            
);

UPDATE usuarios SET rol='admin' WHERE email='asonleonardo@gmail.com';
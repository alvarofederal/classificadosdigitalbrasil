-- Feature 033 (RF-340, RN-340): visitas do site inteiro, por dia de Brasília e pessoa, com as páginas vistas.
-- Tabela nova: nada muda nas existentes. Sem IP: `chave` é o HMAC-SHA-256 da feature 013, com "site" no lugar do anúncio.

-- CreateTable
CREATE TABLE `visitas_do_site` (
    `dia` DATE NOT NULL,
    `chave` CHAR(64) NOT NULL,
    `paginas` INTEGER NOT NULL DEFAULT 1,

    PRIMARY KEY (`dia`, `chave`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

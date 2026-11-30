-- Feature 026 (ADR-27): preços anteriores riscados.
-- Só acrescenta uma coluna vazia em `anuncios`; nenhum anúncio muda.
ALTER TABLE `anuncios` ADD COLUMN `precosAnteriores` VARCHAR(60) NULL;

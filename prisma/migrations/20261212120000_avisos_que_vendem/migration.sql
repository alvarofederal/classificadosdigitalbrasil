-- Feature 034 (RN-353): as marcas dos avisos que vendem, para cada um sair uma vez.
-- Só colunas novas, vazias: nada muda nos dados que existem.

-- AlterTable
ALTER TABLE `anuncios` ADD COLUMN `avisoDePixPendenteEm` DATETIME(3) NULL,
    ADD COLUMN `avisoDeParadoPara` DATETIME(3) NULL;

-- AlterTable
ALTER TABLE `usuarios` ADD COLUMN `avisoSemAnuncioEm` DATETIME(3) NULL;

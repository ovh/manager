# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [0.20.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.19.0...@ovh-ux/manager-account-creation-app@0.20.0) (2026-12-28)


### Bug Fixes

* **account-creation:** find the UID in a refusal that names national_identification_number ([149fc04](https://github.com/ovh/manager/commit/149fc040c923f2fe0c99831ca79c710f8a080cc6))
* **account:** clear option 2 when the UID of a swiss account becomes an ADM number ([7749120](https://github.com/ovh/manager/commit/77491207ad32c12968f23879989f6b4bf956d141)), closes [#CM-534](https://github.com/ovh/manager/issues/CM-534)
* **account:** say an ADM number is not a VAT number when option 2 is disabled ([e4213c3](https://github.com/ovh/manager/commit/e4213c32e19c705beddafdf562eabf9252acac47)), closes [#CM-534](https://github.com/ovh/manager/issues/CM-534)
* **i18n:** add missing translations [CDS 1324] ([6436591](https://github.com/ovh/manager/commit/64365915311909caad4ef29883c4ce8eda663517))


### Features

* **account:** apply the swiss account rules only when the feature flag is active ([0dc1120](https://github.com/ovh/manager/commit/0dc11202687fcca7b031d922262a3da7290db452))
* **account:** change the category of a swiss account on creation ([a499ed0](https://github.com/ovh/manager/commit/a499ed08ed6ecb990932f2f0f4d3c4b13bd3ebda)), closes [#CM-534](https://github.com/ovh/manager/issues/CM-534)
* **account:** choose the VAT registration of a swiss account on creation ([a93c5de](https://github.com/ovh/manager/commit/a93c5de95b2a279316f07f81cb681a302dc7c550)), closes [#CM-534](https://github.com/ovh/manager/issues/CM-534)
* **account:** enter the UID of a swiss account on creation ([3f5e98f](https://github.com/ovh/manager/commit/3f5e98ff832d2f8d484de557730f858286128acf)), closes [#CM-534](https://github.com/ovh/manager/issues/CM-534)
* **account:** restrict the VAT registration of a swiss ADM UID on creation ([b470bfb](https://github.com/ovh/manager/commit/b470bfbc7821295654b31ca00ed4a11eef316e07)), closes [#CM-534](https://github.com/ovh/manager/issues/CM-534)
* **account:** translate the swiss account rules in the other languages ([ce50a1c](https://github.com/ovh/manager/commit/ce50a1c2cdaa5f53d533687560d49b185d7c5472)), closes [#CM-628](https://github.com/ovh/manager/issues/CM-628)





# [0.19.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.18.0...@ovh-ux/manager-account-creation-app@0.19.0) (2026-12-08)


### Features

* **account-creation:** name the Steuernummer in the German W-IdNr. field ([377a3b0](https://github.com/ovh/manager/commit/377a3b0245216ba5a938f429d913eb732404c547)), closes [#CM-608](https://github.com/ovh/manager/issues/CM-608)





# [0.18.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.17.0...@ovh-ux/manager-account-creation-app@0.18.0) (2026-11-30)


### Features

* **account-creation:** redirect to console ([311413e](https://github.com/ovh/manager/commit/311413e6b41d5342111b1aeec9bb13b244659e25))





# [0.17.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.16.2...@ovh-ux/manager-account-creation-app@0.17.0) (2026-11-26)


### Bug Fixes

* **account-creation:** fix minor linting issues ([99c0737](https://github.com/ovh/manager/commit/99c07375e6f1f8a935703007597521eb3425ff70)), closes [#MANAGER-22518](https://github.com/ovh/manager/issues/MANAGER-22518)
* **i18n:** add missing translations [CDS 1321] ([c11deba](https://github.com/ovh/manager/commit/c11deba51aba3d5b51bec6e4b2cba28968a1f648))
* **i18n:** add missing translations [CDS 1323] ([2dc477e](https://github.com/ovh/manager/commit/2dc477e9c9acb92cfeb8e0246c39dc1b8743941e))


### Features

* **account-creation:** collect the turkish identifiers ([3f3bfa6](https://github.com/ovh/manager/commit/3f3bfa6e79af282bfe5106b91252394b2cd5c3f9))
* **account:** handle german customer master data on account creation ([93e329d](https://github.com/ovh/manager/commit/93e329d41508683221e1c3d442be5ffd4f4b2b15)), closes [#MANAGER-23141](https://github.com/ovh/manager/issues/MANAGER-23141)





## [0.16.2](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.16.1...@ovh-ux/manager-account-creation-app@0.16.2) (2026-10-19)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





## [0.16.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.16.0...@ovh-ux/manager-account-creation-app@0.16.1) (2026-09-08)


### Bug Fixes

* update legal form code for administration ([0f2c897](https://github.com/ovh/manager/commit/0f2c89779674e92a664709e04693cfaf3c20e196)), closes [#MANAGER-22371](https://github.com/ovh/manager/issues/MANAGER-22371)





# [0.16.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.15.1...@ovh-ux/manager-account-creation-app@0.16.0) (2026-08-31)


### Bug Fixes

* **i18n:** add missing translations [CDS 1306] ([c0d43ce](https://github.com/ovh/manager/commit/c0d43ce54a4e78a5d4e3d193e8f31745e8f92ffd))


### Features

* **account:** account creation for FR customers only - remove Administration without siret skip ([487875c](https://github.com/ovh/manager/commit/487875c1d4fa9a9579b4da5bd90852955966908e)), closes [#MANAGER-22249](https://github.com/ovh/manager/issues/MANAGER-22249)





## [0.15.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.15.0...@ovh-ux/manager-account-creation-app@0.15.1) (2026-08-12)


### Bug Fixes

* **account-creation:** fix vat select empty value ([ef06acb](https://github.com/ovh/manager/commit/ef06acbbe5e46a001401c1ec3f85aa75650e9a3b)), closes [#MANAGER-22130](https://github.com/ovh/manager/issues/MANAGER-22130)
* **account:** reset einvoicing address on update ([cb9f286](https://github.com/ovh/manager/commit/cb9f286e9a9b9ec03e587059b515017288664dbe)), closes [#MANAGER-22130](https://github.com/ovh/manager/issues/MANAGER-22130)





# [0.15.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.14.2...@ovh-ux/manager-account-creation-app@0.15.0) (2026-08-05)


### Features

* **accoun:** add einvoicing billign address ([d0dbcd2](https://github.com/ovh/manager/commit/d0dbcd22b008e5c34732f70720b88409bd5ff97b)), closes [#MANAGER-21960](https://github.com/ovh/manager/issues/MANAGER-21960)
* **account-creation:** add einvoicing address ([9d11700](https://github.com/ovh/manager/commit/9d1170007c17ab3eee4a16467def674db58708d5)), closes [#MANAGER-21960](https://github.com/ovh/manager/issues/MANAGER-21960)
* **account:** add einvoicingaddress ([0da64f0](https://github.com/ovh/manager/commit/0da64f03229663476fcfa1632c1e32b82fce6dec)), closes [#MANAGER-21960](https://github.com/ovh/manager/issues/MANAGER-21960)





## [0.14.2](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.14.1...@ovh-ux/manager-account-creation-app@0.14.2) (2026-07-22)


### Bug Fixes

* **account-creation:** add modal when country not setted ([644761e](https://github.com/ovh/manager/commit/644761e95b2f9fe17e350e684096b02246a990ad))
* **i18n:** add missing translations [CDS 1287] ([df71fb3](https://github.com/ovh/manager/commit/df71fb384dcd9bc353bd92ff1243f256123d520f))





## [0.14.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.14.0...@ovh-ux/manager-account-creation-app@0.14.1) (2026-06-23)


### Bug Fixes

* **account-creation:** fix vat on no siret ([e73df8e](https://github.com/ovh/manager/commit/e73df8e081e029636767e9a07914b3b00880fd37)), closes [#MANAGER-21427](https://github.com/ovh/manager/issues/MANAGER-21427)





# [0.14.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.13.8...@ovh-ux/manager-account-creation-app@0.14.0) (2026-06-23)


### Bug Fixes

* **account-creation:** rename and move (c)nin for countries except FR ([296e181](https://github.com/ovh/manager/commit/296e181171cb92b8644e2aba37bd75d6440ff657)), closes [#MANAGER-21615](https://github.com/ovh/manager/issues/MANAGER-21615)


### Features

* **account-creation:** add display name field ([00aa76d](https://github.com/ovh/manager/commit/00aa76d7ce786e63a1816078e361566afa8151d1)), closes [#MANAGER-21427](https://github.com/ovh/manager/issues/MANAGER-21427)
* **account-creation:** add FR vat selection ([bbe5bb1](https://github.com/ovh/manager/commit/bbe5bb19c48a7fc5f4885ea2c7d9481e76399250)), closes [#MANAGER-21427](https://github.com/ovh/manager/issues/MANAGER-21427)
* **account-creation:** adjust account legal form from suggestion api ([4818f5d](https://github.com/ovh/manager/commit/4818f5d88ada35600d3db8352dd4c4bf42aa4af5)), closes [#MANAGER-21805](https://github.com/ovh/manager/issues/MANAGER-21805)
* **account-creation:** enable company search for fr terretories ([b832f3d](https://github.com/ovh/manager/commit/b832f3d955d7d96478bd9a93e0a5eda5fd306d49)), closes [#MANAGER-21427](https://github.com/ovh/manager/issues/MANAGER-21427)
* **account-creation:** restrict company search siret ([7d86648](https://github.com/ovh/manager/commit/7d8664840861ab1b716e69cc8bd6aff3f54eb810)), closes [#MANAGER-21427](https://github.com/ovh/manager/issues/MANAGER-21427)





## [0.13.8](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.13.7...@ovh-ux/manager-account-creation-app@0.13.8) (2026-06-08)


### Bug Fixes

* **account-creation:** fix react types version ([53e93cc](https://github.com/ovh/manager/commit/53e93cc12ffd07ab31a8534b15f3421a086cfb01)), closes [#MANAGER-21183](https://github.com/ovh/manager/issues/MANAGER-21183)





## [0.13.7](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.13.6...@ovh-ux/manager-account-creation-app@0.13.7) (2026-04-21)


### Bug Fixes

* **i18n:** add missing translations [CDS 4727] ([462bf1b](https://github.com/ovh/manager/commit/462bf1bc5dd4663c906b8b7fe3b3b287d2a9b63b))
* **i18n:** add missing translations [CDS 4730] ([974462d](https://github.com/ovh/manager/commit/974462da5051776b1e86e7d7332373e167ebea1e))
* **i18n:** add missing translations [CDS 4736] ([4fe94cf](https://github.com/ovh/manager/commit/4fe94cfc6356a7083e26a54595474b1021da15c3))





## [0.13.6](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.13.5...@ovh-ux/manager-account-creation-app@0.13.6) (2026-04-03)


### Bug Fixes

* **account-creation:** update website label for ASIA sub ([f25b817](https://github.com/ovh/manager/commit/f25b81748ad464da9e87f1943967ac79112bf28c)), closes [#MANAGER-20710](https://github.com/ovh/manager/issues/MANAGER-20710)





## [0.13.5](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.13.4...@ovh-ux/manager-account-creation-app@0.13.5) (2026-03-31)


### Bug Fixes

* **account-creation:** improve company search ([8051acd](https://github.com/ovh/manager/commit/8051acd7a546ae297f9d4beb230b71de04c8d550)), closes [#MANAGER-20993](https://github.com/ovh/manager/issues/MANAGER-20993)





## [0.13.4](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.13.3...@ovh-ux/manager-account-creation-app@0.13.4) (2026-03-26)


### Bug Fixes

* **account-creation:** add custom error message for age restriction ([367d1f7](https://github.com/ovh/manager/commit/367d1f7bddc59f9d17a8a7fed5b7366b1b5e531d)), closes [#MANAGER-21118](https://github.com/ovh/manager/issues/MANAGER-21118)
* **account-creation:** auto-remove spaces from cnin ([e54d06d](https://github.com/ovh/manager/commit/e54d06d75d2efc8c4caa52bf62aef1a7f8e90d9b)), closes [#MANAGER-20993](https://github.com/ovh/manager/issues/MANAGER-20993)
* **i18n:** add missing translations [CDS 1227] ([79bfe67](https://github.com/ovh/manager/commit/79bfe6795c7d632363d383194ac6d3d6e3a6ba24))





## [0.13.3](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.13.2...@ovh-ux/manager-account-creation-app@0.13.3) (2026-03-18)


### Bug Fixes

* **i18n:** add missing translations [CDS 4690] ([e52f222](https://github.com/ovh/manager/commit/e52f2223eb9d9483df604ac8fd1333967a827917))
* **i18n:** add missing translations [CDS 4692] ([530d13e](https://github.com/ovh/manager/commit/530d13e214c9ae0775166687eb49188457599b13))
* **i18n:** add missing translations [CDS 4693] ([c29f07c](https://github.com/ovh/manager/commit/c29f07cdcd04ebc429a81ac9d3f15a7758c954eb))
* **i18n:** add missing translations [CDS 4696] ([49a8caa](https://github.com/ovh/manager/commit/49a8caa93617a79e8b4d25e1fba72aa8df29df1d))
* **i18n:** add missing translations [CDS 4704] ([6d8f0b0](https://github.com/ovh/manager/commit/6d8f0b03843a04da3b0838ca85b86716c81d6b5f))
* **i18n:** add missing translations [CDS 4705] ([0e2ef81](https://github.com/ovh/manager/commit/0e2ef81a12a373911280774a0ec245f6a55e23e6))
* **i18n:** add missing translations [CDS 4708] ([cca4ac6](https://github.com/ovh/manager/commit/cca4ac654eebdcdb90ce468b7481f6395ba11cb2))
* **i18n:** add missing translations [CDS 4713] ([7c27d31](https://github.com/ovh/manager/commit/7c27d31588856e18e70e19429b7e85d248b00e06))





## [0.13.2](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.13.1...@ovh-ux/manager-account-creation-app@0.13.2) (2026-03-09)


### Bug Fixes

* **account-creation:** add conditional gender and birthday ([0a7f82a](https://github.com/ovh/manager/commit/0a7f82a0018df029db4b9aeac2bd0c80dffaa3f1)), closes [#MANAGER-20917](https://github.com/ovh/manager/issues/MANAGER-20917)





## [0.13.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.13.0...@ovh-ux/manager-account-creation-app@0.13.1) (2026-03-04)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





# [0.13.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.12.2...@ovh-ux/manager-account-creation-app@0.13.0) (2026-03-03)


### Bug Fixes

* **account-creation:** add conditional NIN ([6e97d0a](https://github.com/ovh/manager/commit/6e97d0a257d60a9502abd5c149ec01a0d7e0dc70)), closes [#MANAGER-21054](https://github.com/ovh/manager/issues/MANAGER-21054)
* **account-creation:** remove siret mandatory hotfix ([d144407](https://github.com/ovh/manager/commit/d144407a6c786fa2d958c88676541797a0e2da5a)), closes [#MANAGER-20933](https://github.com/ovh/manager/issues/MANAGER-20933)
* **i18n:** add missing translations [CDS 1193] ([7af273e](https://github.com/ovh/manager/commit/7af273ebb84029ffcd5c4dafc8cca92fe72cf412))


### Features

* **account-creation:** add corporation type ([30d9741](https://github.com/ovh/manager/commit/30d97412caaf2545aacc7e0b7f473f39ecdeaf23)), closes [#MANAGER-20913](https://github.com/ovh/manager/issues/MANAGER-20913)





## [0.12.2](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.12.1...@ovh-ux/manager-account-creation-app@0.12.2) (2026-02-25)


### Bug Fixes

* **account-creation:** add exit guard and redirection for incomplete accounts ([ac72e40](https://github.com/ovh/manager/commit/ac72e406de89adda6da6d234683ad4d9adfd1f7a)), closes [#MANAGER-20936](https://github.com/ovh/manager/issues/MANAGER-20936)
* **account-creation:** display siret as mandatory for certain countries ([8c4f818](https://github.com/ovh/manager/commit/8c4f81865e4f1ac4cecd75d64db9db32ddc24603)), closes [#MANAGER-20933](https://github.com/ovh/manager/issues/MANAGER-20933)
* **account-creation:** enforce SIRET only for corportation ([c4bc4b9](https://github.com/ovh/manager/commit/c4bc4b901ef26873baf35ce7886a9bf0e4f5047d)), closes [#MANAGER-20997](https://github.com/ovh/manager/issues/MANAGER-20997)
* **account-creation:** export rule from /rules api ([841a58e](https://github.com/ovh/manager/commit/841a58e3bd3a6b52fa5216973486eb32accfb0c8)), closes [#MANAGER-20933](https://github.com/ovh/manager/issues/MANAGER-20933)
* **account-creation:** fix interpolation issue on vat label ([a4a76b2](https://github.com/ovh/manager/commit/a4a76b29d2810df971bd84f1605e122e4deb06c3)), closes [#MANAGER-20912](https://github.com/ovh/manager/issues/MANAGER-20912)
* **account-creation:** fix punctoation in french ([8d5072a](https://github.com/ovh/manager/commit/8d5072aca75d112e4a0c02e9f002c16c28148dcf)), closes [#MANAGER-20999](https://github.com/ovh/manager/issues/MANAGER-20999)
* **account-creation:** fix translations for sms consent and solo trader ([6b07b2c](https://github.com/ovh/manager/commit/6b07b2cc44024639af465acc6722727565dd2548)), closes [#MANAGER-20917](https://github.com/ovh/manager/issues/MANAGER-20917)
* **account-creation:** force-disable ExitGuard on valid form ([898caf3](https://github.com/ovh/manager/commit/898caf38acfbed73a92180e61723e19db2018965)), closes [#MANAGER-20996](https://github.com/ovh/manager/issues/MANAGER-20996)
* **account-creation:** manage CNIN mandatory label ([2f8da35](https://github.com/ovh/manager/commit/2f8da358b646c794d191745f55b367356a0d843a)), closes [#MANAGER-20998](https://github.com/ovh/manager/issues/MANAGER-20998)





## [0.12.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.12.0...@ovh-ux/manager-account-creation-app@0.12.1) (2026-02-20)


### Bug Fixes

* **i18n:** add missing translations [CDS 4674] ([99fbd98](https://github.com/ovh/manager/commit/99fbd98b1125909dc22cdfbdbdab7045f7984926))





# [0.12.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.11.3...@ovh-ux/manager-account-creation-app@0.12.0) (2026-02-17)


### Bug Fixes

* **account-creation:** add subsidiary info to language selection ([b56630c](https://github.com/ovh/manager/commit/b56630c2f8119ab86a4174359a145f76654d1851)), closes [#MANAGER-20902](https://github.com/ovh/manager/issues/MANAGER-20902)
* **account-creation:** display reassurance wording depending on legalform ([183060f](https://github.com/ovh/manager/commit/183060f28afc5d97797264f330c03fcef8dbba40)), closes [#MANAGER-20721](https://github.com/ovh/manager/issues/MANAGER-20721)
* **account-creation:** reset country on language change ([6c5ce57](https://github.com/ovh/manager/commit/6c5ce57c8bdfd22f2d705aaa558d64f4e5600651)), closes [#MANAGER-20710](https://github.com/ovh/manager/issues/MANAGER-20710)
* **account-creation:** save country to local storage during signup ([5b7c279](https://github.com/ovh/manager/commit/5b7c279a1969626ba7239bc65254a53fbe0e785c)), closes [#MANAGER-20231](https://github.com/ovh/manager/issues/MANAGER-20231)
* **i18n:** add missing translations [CDS 4651] ([fe627da](https://github.com/ovh/manager/commit/fe627da8ee129d435a068c2f9a46bb96392a6f80))


### Features

* **account-creation:** add purspose of purchase field on details page ([2b28463](https://github.com/ovh/manager/commit/2b2846325ddfb3c889f1090fd18ea18f679b445a)), closes [#MANAGER-20843](https://github.com/ovh/manager/issues/MANAGER-20843)
* **account-creation:** add sdi it field and vat dynamic label ([318a13b](https://github.com/ovh/manager/commit/318a13b6c812d8a496b780caa97b6ed1e320c941)), closes [#MANAGER-20912](https://github.com/ovh/manager/issues/MANAGER-20912)
* **account-creation:** update account type descriptions ([6c8f715](https://github.com/ovh/manager/commit/6c8f7150beb08794fd27481c657e8a6bd5748fb5)), closes [#MANAGER-20650](https://github.com/ovh/manager/issues/MANAGER-20650)





## [0.11.3](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.11.2...@ovh-ux/manager-account-creation-app@0.11.3) (2026-02-06)


### Bug Fixes

* **i18n:** add missing translations [CDS 4647] ([0681dfe](https://github.com/ovh/manager/commit/0681dfedd238a31ffba0c256f47cd19969e99f7f))





## [0.11.2](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.11.1...@ovh-ux/manager-account-creation-app@0.11.2) (2026-02-05)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





## [0.11.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.11.0...@ovh-ux/manager-account-creation-app@0.11.1) (2026-02-04)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





# [0.11.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.10.2...@ovh-ux/manager-account-creation-app@0.11.0) (2026-02-02)


### Bug Fixes

* **account-creation:** disable button if form not valid ([0a0a1e5](https://github.com/ovh/manager/commit/0a0a1e5e821bf3ca4c9d22322389d6addf3d691b)), closes [#MANAGER-20722](https://github.com/ovh/manager/issues/MANAGER-20722)
* **account-creation:** disable button on invalid legal form ([55633c0](https://github.com/ovh/manager/commit/55633c0f44bbe1901ce0944fc108291025a62c68)), closes [#MANAGER-20715](https://github.com/ovh/manager/issues/MANAGER-20715)
* **account-creation:** fix redirection for unauthenticated users ([ef1e7b0](https://github.com/ovh/manager/commit/ef1e7b017f962ff857140f63b7f9db3a5844c1fe)), closes [#MANAGER-20712](https://github.com/ovh/manager/issues/MANAGER-20712)


### Features

* **account-creation:** add skeleton to details page ([a617c34](https://github.com/ovh/manager/commit/a617c340a57ebad41f68a77d8c36dbc5180d65e4)), closes [#MANAGER-20718](https://github.com/ovh/manager/issues/MANAGER-20718)
* **account-creation:** fix ts errors; add india kyc banner ([099d0ae](https://github.com/ovh/manager/commit/099d0ae29839ff88d9325fce478f195cd8843e2b)), closes [#MANAGER-20697](https://github.com/ovh/manager/issues/MANAGER-20697)





## [0.10.2](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.10.1...@ovh-ux/manager-account-creation-app@0.10.2) (2026-01-30)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





## [0.10.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.10.0...@ovh-ux/manager-account-creation-app@0.10.1) (2026-01-29)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





# [0.10.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.13...@ovh-ux/manager-account-creation-app@0.10.0) (2026-01-27)


### Bug Fixes

* **account-creation:** fix privacy policy link text ([e47a120](https://github.com/ovh/manager/commit/e47a120a15dd8fbd58939aded1c6d2082417f651)), closes [#MANAGER-20652](https://github.com/ovh/manager/issues/MANAGER-20652)


### Features

* **account-creation:** improve account settings pop-over trigger ([312199d](https://github.com/ovh/manager/commit/312199db58c4ffc0090c600308b3c72c9b2b35a0)), closes [#MANAGER-20504](https://github.com/ovh/manager/issues/MANAGER-20504)





## [0.9.13](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.12...@ovh-ux/manager-account-creation-app@0.9.13) (2026-01-23)


### Bug Fixes

* **i18n:** add missing translations [CDS 4606] ([8a702ab](https://github.com/ovh/manager/commit/8a702ab6db65f6b4ec2c301cac5c1a80bb76b7ba))
* **i18n:** add missing translations [CDS 4609] ([54b7e4a](https://github.com/ovh/manager/commit/54b7e4a775df6cdd4b2de0a6bf0528fec1f6e948))





## [0.9.12](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.11...@ovh-ux/manager-account-creation-app@0.9.12) (2026-01-22)


### Bug Fixes

* **account-creation:** fix redirection to type ([5de46a0](https://github.com/ovh/manager/commit/5de46a0d970cf84d26ec7526eaa193ac3d885c91)), closes [#INC0184120](https://github.com/ovh/manager/issues/INC0184120)





## [0.9.11](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.10...@ovh-ux/manager-account-creation-app@0.9.11) (2026-01-20)


### Bug Fixes

* **account-creation:** remove settings redirection ([70ef49e](https://github.com/ovh/manager/commit/70ef49e5fc6d3ed4bb192c9e68e61dbcaf99d813))





## [0.9.10](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.9...@ovh-ux/manager-account-creation-app@0.9.10) (2026-01-20)


### Bug Fixes

* **i18n:** add missing translations [CDS 4601] ([9c3eee5](https://github.com/ovh/manager/commit/9c3eee5045299f68f45ba2d2dad4448feb79d9e2))
* **i18n:** add missing translations [CDS 4603] ([7cf2ef9](https://github.com/ovh/manager/commit/7cf2ef91526851c766dbd7d0d1c9163d9bd2f0a5))





## [0.9.9](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.8...@ovh-ux/manager-account-creation-app@0.9.9) (2026-01-15)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





## [0.9.8](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.7...@ovh-ux/manager-account-creation-app@0.9.8) (2026-01-15)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





## [0.9.7](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.6...@ovh-ux/manager-account-creation-app@0.9.7) (2026-01-14)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





## [0.9.6](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.5...@ovh-ux/manager-account-creation-app@0.9.6) (2026-01-13)


### Bug Fixes

* **account-creation:** fix labeu sanitize ([c284900](https://github.com/ovh/manager/commit/c284900a4e0f37b60ffe9991e4b63740ac5bf4a2)), closes [#MANAGER-20711](https://github.com/ovh/manager/issues/MANAGER-20711)





## [0.9.5](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.4...@ovh-ux/manager-account-creation-app@0.9.5) (2026-01-07)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





## [0.9.4](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.3...@ovh-ux/manager-account-creation-app@0.9.4) (2026-01-05)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





## [0.9.3](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.2...@ovh-ux/manager-account-creation-app@0.9.3) (2026-01-02)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





## [0.9.2](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.1...@ovh-ux/manager-account-creation-app@0.9.2) (2025-12-31)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





## [0.9.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.9.0...@ovh-ux/manager-account-creation-app@0.9.1) (2025-12-22)


### Bug Fixes

* **i18n:** add missing translations [CDS 4542] ([8bf2af4](https://github.com/ovh/manager/commit/8bf2af4fe7e606a203e5da394e5a42ad41d75f62))





# [0.9.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.8.4...@ovh-ux/manager-account-creation-app@0.9.0) (2025-12-22)


### Features

* **account-creation:** disable useMe hook if userid cookie not present ([a4f5e33](https://github.com/ovh/manager/commit/a4f5e332ed167c3e47a02391bc4e2f943b2d0309)), closes [#MANAGER-20043](https://github.com/ovh/manager/issues/MANAGER-20043)
* **account-creation:** reset phone field on phoneType change ([00fd1f3](https://github.com/ovh/manager/commit/00fd1f30af4589eb5999bba5e6cbb3e256fabb87)), closes [#MANAGER-20510](https://github.com/ovh/manager/issues/MANAGER-20510)





## [0.8.4](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.8.3...@ovh-ux/manager-account-creation-app@0.8.4) (2025-12-18)


### Bug Fixes

* **i18n:** add missing translations [CDS 4537] ([0e72f25](https://github.com/ovh/manager/commit/0e72f25756f159f8e9f1a4ac26885e5f9e435abb))





## [0.8.3](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.8.2...@ovh-ux/manager-account-creation-app@0.8.3) (2025-12-16)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





## [0.8.2](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.8.1...@ovh-ux/manager-account-creation-app@0.8.2) (2025-12-16)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





## [0.8.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.8.0...@ovh-ux/manager-account-creation-app@0.8.1) (2025-12-15)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





# [0.8.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.7.2...@ovh-ux/manager-account-creation-app@0.8.0) (2025-12-15)


### Bug Fixes

* **account-creation:** update phone country on country selection change ([58cfb36](https://github.com/ovh/manager/commit/58cfb36aeafdad469435175a077ab9a79240a0fa)), closes [#MANAGER-20502](https://github.com/ovh/manager/issues/MANAGER-20502)
* **account-creation:** use phone number from ods 19 ([4d144ea](https://github.com/ovh/manager/commit/4d144ea2492508469bc46b8b4885c999d7d05683)), closes [#MANAGER-20468](https://github.com/ovh/manager/issues/MANAGER-20468)


### Features

* **account-creation:** change logo ([2980a95](https://github.com/ovh/manager/commit/2980a9546e55d1896be44a3e1efa11fe3d879252)), closes [#MANAGER-20304](https://github.com/ovh/manager/issues/MANAGER-20304)





## [0.7.2](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.7.1...@ovh-ux/manager-account-creation-app@0.7.2) (2025-12-12)


### Bug Fixes

* **i18n:** add missing translations [CDS 4530] ([7e3e3fe](https://github.com/ovh/manager/commit/7e3e3fe87aea2b7799c75bb8440e36e5cecac077))





## [0.7.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.7.0...@ovh-ux/manager-account-creation-app@0.7.1) (2025-12-10)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





# [0.7.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.6.0...@ovh-ux/manager-account-creation-app@0.7.0) (2025-12-08)


### Bug Fixes

* **account-creation:** details form error messages ([321d03c](https://github.com/ovh/manager/commit/321d03c3ca1ff982f1b97aa47dc1b93e736dea50)), closes [#MANAGER-20462](https://github.com/ovh/manager/issues/MANAGER-20462)
* **account-creation:** switch from tooltip to popover ([644cf0e](https://github.com/ovh/manager/commit/644cf0e939076b8cd4a68476034a156e07fe0c02)), closes [#MANAGER-20474](https://github.com/ovh/manager/issues/MANAGER-20474)


### Features

* **account-creation:** set up tracking ([8d7bd2c](https://github.com/ovh/manager/commit/8d7bd2cd60db84fe50e27d4fd9e2e898c9f75116)), closes [#MANAGER-19491](https://github.com/ovh/manager/issues/MANAGER-19491)





# [0.6.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.5.0...@ovh-ux/manager-account-creation-app@0.6.0) (2025-12-05)


### Features

* use fixed versions for tests setup ([f917f0c](https://github.com/ovh/manager/commit/f917f0cb6a3c06f1cceb8a1bca8d1f42d66c4ee7)), closes [#MANAGER-20363](https://github.com/ovh/manager/issues/MANAGER-20363)





# [0.5.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.4.1...@ovh-ux/manager-account-creation-app@0.5.0) (2025-12-03)


### Bug Fixes

* **account-creation:** allow country edition if user has none ([38fc10c](https://github.com/ovh/manager/commit/38fc10cd968e21c152f16b81fe1f3d861a55ab6b)), closes [#MANAGER-20433](https://github.com/ovh/manager/issues/MANAGER-20433)
* **account-creation:** configure tracking with locale ([7ac24f7](https://github.com/ovh/manager/commit/7ac24f79fcc98e3119aec5a1bd72c4f1c56cda61)), closes [#MANAGER-20431](https://github.com/ovh/manager/issues/MANAGER-20431)
* **account-creation:** fix crashe in settings page ([ecaf3c2](https://github.com/ovh/manager/commit/ecaf3c2bab2aeb54d62c8ef56ae15aed8a04aa93)), closes [#MANAGER-20305](https://github.com/ovh/manager/issues/MANAGER-20305)


### Features

* **account-creation:** add popover in settings page ([a0a015f](https://github.com/ovh/manager/commit/a0a015f50916a31ea1e00957f5ab5a03ebb5d119)), closes [#MANAGER-20104](https://github.com/ovh/manager/issues/MANAGER-20104)
* **account-creation:** add query params persistence in type and company ([28522cc](https://github.com/ovh/manager/commit/28522cc8f025312803010db0b2816d73ff6ce68d)), closes [#MANAGER-20444](https://github.com/ovh/manager/issues/MANAGER-20444)
* **account-creation:** update label fields for personal and corporation details ([0f99699](https://github.com/ovh/manager/commit/0f99699454d37900bf271005d33a4841e6d226a1)), closes [#MANAGER-20105](https://github.com/ovh/manager/issues/MANAGER-20105)





## [0.4.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.4.0...@ovh-ux/manager-account-creation-app@0.4.1) (2025-12-01)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





# [0.4.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.3.2...@ovh-ux/manager-account-creation-app@0.4.0) (2025-11-27)


### Bug Fixes

* **account-creation:** query params persistence ([d295238](https://github.com/ovh/manager/commit/d295238d975daccf817cdd90d4912be23379a1d9)), closes [#MANAGER-17394](https://github.com/ovh/manager/issues/MANAGER-17394)


### Features

* **account-creation:** redirection post account creation ([087312d](https://github.com/ovh/manager/commit/087312d875d2904df051498079fdbee333992efa)), closes [#MANAGER-19812](https://github.com/ovh/manager/issues/MANAGER-19812)
* **account-creation:** remove mock and link api for settings page ([89b9d7b](https://github.com/ovh/manager/commit/89b9d7b7e1f02a5878d892133d4a3c5c11cda78e)), closes [#MANAGER-19878](https://github.com/ovh/manager/issues/MANAGER-19878)





## [0.3.2](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.3.1...@ovh-ux/manager-account-creation-app@0.3.2) (2025-11-27)


### Bug Fixes

* **i18n:** add missing translations [CDS 4477] ([eda1923](https://github.com/ovh/manager/commit/eda19233693f22b1e6006e3c145d1458dbf25489))
* **i18n:** add missing translations [CDS 4485] ([5a790a0](https://github.com/ovh/manager/commit/5a790a035f2b13b097b998e2e0926c9a9a52495c))





## [0.3.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.3.0...@ovh-ux/manager-account-creation-app@0.3.1) (2025-11-19)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





# [0.3.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.2.3...@ovh-ux/manager-account-creation-app@0.3.0) (2025-11-17)


### Features

* **account-creation:** manage redirection from settings page ([68b8c3f](https://github.com/ovh/manager/commit/68b8c3fe3308b7ab9cfaa256fa7cbed850023081)), closes [#MANAGER-17394](https://github.com/ovh/manager/issues/MANAGER-17394)





## [0.2.3](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.2.2...@ovh-ux/manager-account-creation-app@0.2.3) (2025-11-16)


### Bug Fixes

* resolve flaky test ([e6882cb](https://github.com/ovh/manager/commit/e6882cbd16a021e333f51f0cb35caa980f4b5da3)), closes [#MANAGER-19484](https://github.com/ovh/manager/issues/MANAGER-19484)





## [0.2.2](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.2.1...@ovh-ux/manager-account-creation-app@0.2.2) (2025-11-14)


### Bug Fixes

* **i18n:** add missing translations [CDS 4466] ([5b0902e](https://github.com/ovh/manager/commit/5b0902e4163cce078140abd846a9ddc955ee97d1))





## [0.2.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.2.0...@ovh-ux/manager-account-creation-app@0.2.1) (2025-11-13)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





# [0.2.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.1.2...@ovh-ux/manager-account-creation-app@0.2.0) (2025-11-12)


### Bug Fixes

* **account-creation:** handle area, ux issues, required asterisks ([4637ad7](https://github.com/ovh/manager/commit/4637ad76e540f31f78966c330c9994c16e086adb)), closes [#MANAGER-19805](https://github.com/ovh/manager/issues/MANAGER-19805)


### Features

* **account-creation:** update design and add popover in choose account creation ([ebe0aff](https://github.com/ovh/manager/commit/ebe0aff7c50d0e204641d793f896ea273f255b8e)), closes [#MANAGER-19990](https://github.com/ovh/manager/issues/MANAGER-19990)





## [0.1.2](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.1.1...@ovh-ux/manager-account-creation-app@0.1.2) (2025-11-11)


### Bug Fixes

* **i18n:** add missing translations [CDS 4459] ([533bc0c](https://github.com/ovh/manager/commit/533bc0c737395b03dcb567af3e14a0b7109018b2))





## [0.1.1](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.1.0...@ovh-ux/manager-account-creation-app@0.1.1) (2025-11-06)

**Note:** Version bump only for package @ovh-ux/manager-account-creation-app





# [0.1.0](https://github.com/ovh/manager/compare/@ovh-ux/manager-account-creation-app@0.0.0...@ovh-ux/manager-account-creation-app@0.1.0) (2025-11-05)


### Bug Fixes

* **account-creation:** add siren field in account creation ([4368721](https://github.com/ovh/manager/commit/43687217445936f8081f3f4209483a9c9571cc53)), closes [#MANAGER-20005](https://github.com/ovh/manager/issues/MANAGER-20005)
* **account-creation:** fix translation on siret page ([9f6d376](https://github.com/ovh/manager/commit/9f6d3761b8fd6438be0fa0a8fcc1b1b520658bcf)), closes [#MANAGER-20004](https://github.com/ovh/manager/issues/MANAGER-20004)
* **i18n:** add missing translations [CDS 675] ([d984286](https://github.com/ovh/manager/commit/d984286361b19b2a0165bb7992ac00f7f1481838))


### Features

* **account-creaction:** add account details form ([0ba9c10](https://github.com/ovh/manager/commit/0ba9c10983dd611ba38f5da1b3f64090a26a8f02)), closes [#MANAGER-17337](https://github.com/ovh/manager/issues/MANAGER-17337)
* **account-creation:** add navigation between steps ([4fac486](https://github.com/ovh/manager/commit/4fac4861db0c1c8faf49e16640eb8142e87e0f57)), closes [#MANAGER-19260](https://github.com/ovh/manager/issues/MANAGER-19260)
* **account-creation:** add new language selector menu ([113a9aa](https://github.com/ovh/manager/commit/113a9aa3422a77881681931aec0ca5461b0ccf34)), closes [#MANAGER-16322](https://github.com/ovh/manager/issues/MANAGER-16322)
* **account-creation:** add privacy policy footer ([cfa06c2](https://github.com/ovh/manager/commit/cfa06c2a20c608f287b4e031924a0167601b5a5a)), closes [#MANAGER-18584](https://github.com/ovh/manager/issues/MANAGER-18584)
* **account-creation:** add smsm consent ([5827d6a](https://github.com/ovh/manager/commit/5827d6a98e5c4cd976f2adf9d13f051f35fb95f3)), closes [#MANAGER-19805](https://github.com/ovh/manager/issues/MANAGER-19805)
* **account-creation:** added user and redirection management ([27d992a](https://github.com/ovh/manager/commit/27d992a0511f87676465c53c492a149aedcfa390)), closes [#MANAGER-17333](https://github.com/ovh/manager/issues/MANAGER-17333)
* **account-creation:** created account type selection page ([720a62a](https://github.com/ovh/manager/commit/720a62a34dfc61e54751cfac9401c5a455835ee8)), closes [#MANAGER-17336](https://github.com/ovh/manager/issues/MANAGER-17336)
* **account-creation:** created company search page ([381cf27](https://github.com/ovh/manager/commit/381cf27ddaaef4cb0e13fca474a812d0e50d61b0)), closes [#MANAGER-17336](https://github.com/ovh/manager/issues/MANAGER-17336)
* **account-creation:** created the new µapp ([421f584](https://github.com/ovh/manager/commit/421f5843811f8aefb71befb19af0aa705cd32198)), closes [#MANAGER-17333](https://github.com/ovh/manager/issues/MANAGER-17333)
* **account-creation:** fix design and route parameters ([b2a01e8](https://github.com/ovh/manager/commit/b2a01e8bcf1615f6552983be992f0f9c349b3992)), closes [#MANAGER-17337](https://github.com/ovh/manager/issues/MANAGER-17337)
* **account-creation:** integrated data usage consent modal ([61be106](https://github.com/ovh/manager/commit/61be1063e8aebbc1554058843fa07d9ee519501e)), closes [#MANAGER-17746](https://github.com/ovh/manager/issues/MANAGER-17746)
* **account-creation:** legal form specific wording and flow ([635e872](https://github.com/ovh/manager/commit/635e872dfdd942ea583f38d879aa2db3a414da18)), closes [#MANAGER-19260](https://github.com/ovh/manager/issues/MANAGER-19260)
* **account-creation:** migrate to new types from manager-config ([686db9d](https://github.com/ovh/manager/commit/686db9d7fd777362524114af660868e20d7f39e5)), closes [#MANAGER-17337](https://github.com/ovh/manager/issues/MANAGER-17337)
* **account-creation:** redirect non GB user to legacy signup ([f58bc91](https://github.com/ovh/manager/commit/f58bc916a9b81ad2611c38fed5886234d1da3bbe)), closes [#MANAGER-17392](https://github.com/ovh/manager/issues/MANAGER-17392)
* **account-creation:** refactor accountd details page ([42916c7](https://github.com/ovh/manager/commit/42916c78d1e78d2667c77873e4c5f5e5a8bdb341)), closes [#MANAGER-17337](https://github.com/ovh/manager/issues/MANAGER-17337)
* **account-creation:** refactor zod hook and file structure ([e2da469](https://github.com/ovh/manager/commit/e2da4694642888bc4a39fadd8eb89c773dc9ce2f)), closes [#MANAGER-17337](https://github.com/ovh/manager/issues/MANAGER-17337)
* **account-creation:** set up settings page ([ae72a47](https://github.com/ovh/manager/commit/ae72a47f75bce00be12826b9f3c6c63a30c59a1a)), closes [#MANAGER-17334](https://github.com/ovh/manager/issues/MANAGER-17334)
* **account-creation:** setup application layout ([028dbb3](https://github.com/ovh/manager/commit/028dbb38f9dd5cf7947c8180ad79ab9a5f94090a)), closes [#MANAGER-17333](https://github.com/ovh/manager/issues/MANAGER-17333)
* **account-creation:** update corportation field name ([#18719](https://github.com/ovh/manager/issues/18719)) ([c92004c](https://github.com/ovh/manager/commit/c92004cd5445ce68d788e5fa04579ac1fa7ee4f0)), closes [#MANAGER-19354](https://github.com/ovh/manager/issues/MANAGER-19354)
* **account-creation:** update tracking config on legal form change ([01b75e0](https://github.com/ovh/manager/commit/01b75e0ca5da78011f98a5afd045b12d6b4cb8e3)), closes [#MANAGER-17746](https://github.com/ovh/manager/issues/MANAGER-17746)

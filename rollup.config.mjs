import commonjs from '@rollup/plugin-commonjs'
import json from '@rollup/plugin-json'
import nodeResolve from '@rollup/plugin-node-resolve'
import terser from '@rollup/plugin-terser'
import typescript from '@rollup/plugin-typescript'

import pkg from './package.json' with { type: 'json' }

const bannerText = `/*! *****************************************************************************
  ${pkg.name}
  Version ${pkg.version}

  ${pkg.description}
  Please submit bugs at ${pkg.bugs.url}

  (c) ${pkg.author}
  Licence: ${pkg.license}

  This file is auto-generated. Do not edit.
***************************************************************************** */

`
export default [
    {
        input: './src/client/Client.ts',
        external: ['logger', 'moment'],
        plugins: [
            typescript({ sourceMap: true, inlineSources: true }),
            nodeResolve(),
            commonjs(),
            terser({
                format: {
                    comments: false,
                    preamble: bannerText.trim()
                }
            })
        ],
        output: {
            banner: bannerText,
            file: `./${pkg.main}`,
            format: 'iife',
            sourcemap: true,
            sourcemapExcludeSources: false,
            globals: {
                logger: 'Log',
                moment: 'moment',
            }
        }
    },
    {
        input: './src/backend/Backend.ts',
        external: ['node_helper', 'logger'],
        output: {
            banner: bannerText,
            file: './node_helper.js',
            format: 'cjs',
            interop: 'auto',
            sourcemap: true
        },
        plugins: [
            json(),
            typescript({ sourceMap: true, inlineSources: true }),
            nodeResolve(),
            commonjs({
                requireReturnsDefault: 'auto'
            }),
            terser({
                format: {
                    comments: false,
                    preamble: bannerText.trim()
                }
            })
        ]
    }
]